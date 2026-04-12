import { useState, useRef, useCallback, useEffect } from 'react';
import { Task } from '../utils/mockData';
import { daysBetween, addDays, parseDate, formatDate } from '../utils/dateUtils';

export function useTaskDrag(
  task: Task,
  onUpdate: (updates: Partial<Task>) => void,
  dayWidth: number,
  timelineStartDate: Date
) {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const dragStartXRef = useRef(0);
  const initialTaskRef = useRef<Task | null>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    dragStartXRef.current = e.clientX;
    initialTaskRef.current = { ...task };
  }, [task]);

  const handleResizeMouseDown = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIsResizing(true);
    dragStartXRef.current = e.clientX;
    initialTaskRef.current = { ...task };
  }, [task]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!initialTaskRef.current) return;

      if (isDragging) {
        const deltaX = e.clientX - dragStartXRef.current;
        const daysDelta = Math.round(deltaX / dayWidth);
        
        const initialStart = parseDate(initialTaskRef.current.startDate);
        const initialEnd = parseDate(initialTaskRef.current.endDate);
        const duration = daysBetween(initialStart, initialEnd);
        
        const newStart = addDays(initialStart, daysDelta);
        const newEnd = addDays(newStart, duration);
        
        onUpdate({
          startDate: formatDate(newStart),
          endDate: formatDate(newEnd)
        });
      }

      if (isResizing) {
        const deltaX = e.clientX - dragStartXRef.current;
        const daysDelta = Math.round(deltaX / dayWidth);
        
        const initialStart = parseDate(initialTaskRef.current.startDate);
        const initialEnd = parseDate(initialTaskRef.current.endDate);
        
        let newEnd = addDays(initialEnd, daysDelta);
        const newDuration = daysBetween(initialStart, newEnd);
        
        if (newDuration < 1) {
          newEnd = addDays(initialStart, 1);
        }
        
        onUpdate({
          endDate: formatDate(newEnd)
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
      initialTaskRef.current = null;
    };

    if (isDragging || isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, dayWidth, onUpdate]);

  return {
    isDragging,
    isResizing,
    handleMouseDown,
    handleResizeMouseDown
  };
}

export function useRowReorder(
  tasks: Task[],
  onReorder: (newTasks: Task[]) => void
) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const draggedItemRef = useRef<Task | null>(null);

  const handleDragStart = useCallback((e: React.MouseEvent, index: number) => {
    e.preventDefault();
    setDraggedIndex(index);
    draggedItemRef.current = tasks[index];
  }, [tasks]);

  const handleDragEnter = useCallback((index: number) => {
    if (draggedIndex !== null && index !== draggedIndex) {
      setHoverIndex(index);
    }
  }, [draggedIndex]);

  const handleDragEnd = useCallback(() => {
    if (draggedIndex !== null && hoverIndex !== null && draggedItemRef.current) {
      const newTasks = [...tasks];
      newTasks.splice(draggedIndex, 1);
      newTasks.splice(hoverIndex, 0, draggedItemRef.current);
      onReorder(newTasks);
    }
    setDraggedIndex(null);
    setHoverIndex(null);
    draggedItemRef.current = null;
  }, [draggedIndex, hoverIndex, tasks, onReorder]);

  return {
    draggedIndex,
    hoverIndex,
    handleDragStart,
    handleDragEnter,
    handleDragEnd
  };
}
