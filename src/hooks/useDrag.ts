import { useState, useCallback, useEffect, useRef } from 'react';
import type { Task } from '../utils/mockData';
import { parseDate, formatDate, daysBetween, addDays } from '../utils/dateUtils';

interface UseTaskDragParams {
  task: Task;
  onUpdate: (updates: Partial<Task>) => void;
  dayWidth: number;
}

interface UseTaskDragResult {
  isDragging: boolean;
  isResizing: boolean;
  handleMouseDown: (e: React.MouseEvent) => void;
  handleResizeMouseDown: (e: React.MouseEvent) => void;
}

export function useTaskDrag({
  task,
  onUpdate,
  dayWidth
}: UseTaskDragParams): UseTaskDragResult {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const dragStartXRef = useRef(0);
  const originalStartDateRef = useRef('');
  const originalEndDateRef = useRef('');

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
    dragStartXRef.current = e.clientX;
    originalStartDateRef.current = task.startDate;
    originalEndDateRef.current = task.endDate;
  }, [task]);

  const handleResizeMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(true);
    dragStartXRef.current = e.clientX;
    originalEndDateRef.current = task.endDate;
  }, [task]);

  useEffect(() => {
    if (!isDragging && !isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - dragStartXRef.current;
      const daysDelta = Math.round(deltaX / dayWidth);

      if (isDragging) {
        const originalStart = parseDate(originalStartDateRef.current);
        const originalEnd = parseDate(originalEndDateRef.current);
        const newStart = addDays(originalStart, daysDelta);
        const newEnd = addDays(originalEnd, daysDelta);
        onUpdate({
          startDate: formatDate(newStart),
          endDate: formatDate(newEnd)
        });
      } else if (isResizing) {
        const originalStart = parseDate(task.startDate);
        const originalEnd = parseDate(originalEndDateRef.current);
        const newEnd = addDays(originalEnd, daysDelta);
        const duration = daysBetween(newEnd, originalStart);
        if (duration >= 1) {
          onUpdate({
            endDate: formatDate(newEnd)
          });
        }
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, dayWidth, onUpdate, task.startDate]);

  return {
    isDragging,
    isResizing,
    handleMouseDown,
    handleResizeMouseDown
  };
}

interface UseRowReorderParams {
  tasks: Task[];
  onReorder: (newTasks: Task[]) => void;
}

interface UseRowReorderResult {
  dragIndex: number | null;
  dropIndex: number | null;
  handleRowMouseDown: (index: number, e: React.MouseEvent) => void;
}

export function useRowReorder({
  tasks,
  onReorder
}: UseRowReorderParams): UseRowReorderResult {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);

  const handleRowMouseDown = useCallback((index: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragIndex(index);
    setDropIndex(index);
  }, []);

  useEffect(() => {
    if (dragIndex === null) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rows = document.querySelectorAll(`.${require('../components/GanttChart.module.css').default.listRow}`);
      if (rows.length === 0) return;

      let newIndex = 0;
      for (let i = 0; i < rows.length; i++) {
        const rect = rows[i].getBoundingClientRect();
        if (e.clientY >= rect.top && e.clientY < rect.bottom) {
          newIndex = i;
          break;
        }
        if (e.clientY >= rect.bottom) {
          newIndex = i + 1;
        }
      }

      newIndex = Math.max(0, Math.min(newIndex, tasks.length - 1));
      setDropIndex(newIndex);
    };

    const handleMouseUp = () => {
      if (dragIndex !== null && dropIndex !== null && dragIndex !== dropIndex) {
        const newTasks = [...tasks];
        const [removed] = newTasks.splice(dragIndex, 1);
        newTasks.splice(dropIndex, 0, removed);
        onReorder(newTasks);
      }
      setDragIndex(null);
      setDropIndex(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragIndex, dropIndex, tasks, onReorder]);

  return {
    dragIndex,
    dropIndex,
    handleRowMouseDown
  };
}
