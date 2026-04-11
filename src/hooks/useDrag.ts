import { useCallback, useRef } from 'react';
import { addDays, daysBetween, formatDate, parseDate } from '../utils/dateUtils';
import type { Task } from '../utils/mockData';

interface UseTaskDragOptions {
  dayWidth: number;
  timelineStart: Date;
  onTaskUpdate: (id: string, updates: Partial<Pick<Task, 'startDate' | 'endDate'>>) => void;
}

export function useTaskDrag({ dayWidth, timelineStart, onTaskUpdate }: UseTaskDragOptions) {
  const dragRef = useRef<{
    taskId: string;
    startX: number;
    mode: 'move' | 'resize';
    origStart: string;
    origEnd: string;
  } | null>(null);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent, taskId: string, startDate: string, endDate: string, mode: 'move' | 'resize') => {
      e.preventDefault();
      e.stopPropagation();
      dragRef.current = { taskId, startX: e.clientX, mode, origStart: startDate, origEnd: endDate };

      const handleMouseMove = (ev: MouseEvent) => {
        if (!dragRef.current) return;
        const dx = ev.clientX - dragRef.current.startX;
        const dayOffset = Math.round(dx / dayWidth);
        if (dayOffset === 0) return;

        const { mode: dragMode, origStart, origEnd, taskId: id } = dragRef.current;
        const start = parseDate(origStart);
        const end = parseDate(origEnd);

        if (dragMode === 'move') {
          const newStart = addDays(start, dayOffset);
          const newEnd = addDays(end, dayOffset);
          onTaskUpdate(id, { startDate: formatDate(newStart), endDate: formatDate(newEnd) });
        } else {
          const newEnd = addDays(end, dayOffset);
          const duration = daysBetween(start, newEnd);
          if (duration < 1) return;
          onTaskUpdate(id, { endDate: formatDate(newEnd) });
        }
      };

      const handleMouseUp = () => {
        dragRef.current = null;
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      };

      document.body.style.cursor = 'grabbing';
      document.body.style.userSelect = 'none';
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    },
    [dayWidth, onTaskUpdate]
  );

  return { handleMouseDown };
}

interface UseRowReorderOptions {
  onReorder: (fromIndex: number, toIndex: number) => void;
  rowHeight: number;
}

export function useRowReorder({ onReorder, rowHeight }: UseRowReorderOptions) {
  const dragRef = useRef<{
    taskId: string;
    fromIndex: number;
    startY: number;
    offsetY: number;
  } | null>(null);

  const dropIndexRef = useRef<number | null>(null);

  const handleRowDragStart = useCallback(
    (e: React.MouseEvent, taskId: string, index: number) => {
      e.preventDefault();
      dragRef.current = { taskId, fromIndex: index, startY: e.clientY, offsetY: 0 };
      dropIndexRef.current = null;

      const handleMouseMove = (ev: MouseEvent) => {
        if (!dragRef.current) return;
        dragRef.current.offsetY = ev.clientY - dragRef.current.startY;
      };

      const handleMouseUp = () => {
        if (dragRef.current && dropIndexRef.current !== null && dropIndexRef.current !== dragRef.current.fromIndex) {
          onReorder(dragRef.current.fromIndex, dropIndexRef.current);
        }
        dragRef.current = null;
        dropIndexRef.current = null;
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      };

      document.body.style.cursor = 'grabbing';
      document.body.style.userSelect = 'none';
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    },
    [onReorder]
  );

  const getDragOffset = useCallback(() => {
    return dragRef.current?.offsetY ?? 0;
  }, []);

  const getDragTaskId = useCallback(() => {
    return dragRef.current?.taskId ?? null;
  }, []);

  const setDropIndex = useCallback((index: number | null) => {
    dropIndexRef.current = index;
  }, []);

  const getDropIndex = useCallback(() => {
    return dropIndexRef.current;
  }, []);

  return { handleRowDragStart, getDragOffset, getDragTaskId, setDropIndex, getDropIndex };
}
