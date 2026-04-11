import { useState, useRef, useCallback, useEffect } from 'react';
import type { Task } from '../utils/mockData';
import { addDays, daysBetween, parseDate, formatDate } from '../utils/dateUtils';

export interface UseTaskDragParams {
  task: Task;
  dayWidth: number;
  minStartDate: Date;
  onUpdate: (updated: Task) => void;
}

export interface UseTaskDragResult {
  isDragging: boolean;
  isResizing: boolean;
  handleBarMouseDown: (e: React.MouseEvent) => void;
  handleResizeMouseDown: (e: React.MouseEvent) => void;
}

export function useTaskDrag({
  task,
  dayWidth,
  minStartDate,
  onUpdate,
}: UseTaskDragParams): UseTaskDragResult {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  
  const startXRef = useRef(0);
  const initialStartDateRef = useRef<Date | null>(null);
  const initialEndDateRef = useRef<Date | null>(null);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging && !isResizing) return;
      
      const deltaX = e.clientX - startXRef.current;
      const deltaDays = Math.round(deltaX / dayWidth);
      
      if (isDragging && initialStartDateRef.current && initialEndDateRef.current) {
        const originalStart = initialStartDateRef.current;
        const originalEnd = initialEndDateRef.current;
        const duration = daysBetween(originalStart, originalEnd);
        
        let newStart = addDays(originalStart, deltaDays);
        
        if (daysBetween(minStartDate, newStart) < 0) {
          newStart = minStartDate;
        }
        
        const newEnd = addDays(newStart, duration);
        
        onUpdate({
          ...task,
          startDate: formatDate(newStart),
          endDate: formatDate(newEnd),
        });
      }
      
      if (isResizing && initialEndDateRef.current && initialStartDateRef.current) {
        const originalEnd = initialEndDateRef.current;
        const originalStart = initialStartDateRef.current;
        
        let newEnd = addDays(originalEnd, deltaDays);
        
        const minEnd = addDays(originalStart, 1);
        if (daysBetween(minEnd, newEnd) < 0) {
          newEnd = minEnd;
        }
        
        onUpdate({
          ...task,
          endDate: formatDate(newEnd),
        });
      }
    },
    [isDragging, isResizing, dayWidth, minStartDate, task, onUpdate]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setIsResizing(false);
  }, []);

  useEffect(() => {
    if (isDragging || isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, isResizing, handleMouseMove, handleMouseUp]);

  const handleBarMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      startXRef.current = e.clientX;
      initialStartDateRef.current = parseDate(task.startDate);
      initialEndDateRef.current = parseDate(task.endDate);
      setIsDragging(true);
    },
    [task]
  );

  const handleResizeMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      startXRef.current = e.clientX;
      initialStartDateRef.current = parseDate(task.startDate);
      initialEndDateRef.current = parseDate(task.endDate);
      setIsResizing(true);
    },
    [task]
  );

  return {
    isDragging,
    isResizing,
    handleBarMouseDown,
    handleResizeMouseDown,
  };
}

export interface UseRowReorderParams<T extends { id: string }> {
  items: T[];
  onReorder: (newItems: T[]) => void;
}

export interface UseRowReorderResult<T extends { id: string }> {
  draggedIndex: number | null;
  dropIndex: number | null;
  handleRowMouseDown: (index: number) => (e: React.MouseEvent) => void;
}

export function useRowReorder<T extends { id: string }>({
  items,
  onReorder,
}: UseRowReorderParams<T>): UseRowReorderResult<T> {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const startYRef = useRef(0);
  const startIndexRef = useRef<number | null>(null);
  const itemsRef = useRef(items);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging || startIndexRef.current === null) return;
      
      const deltaY = e.clientY - startYRef.current;
      const rowHeight = 48;
      const deltaRows = Math.round(deltaY / rowHeight);
      
      let newDropIndex = startIndexRef.current + deltaRows;
      
      if (newDropIndex < 0) newDropIndex = 0;
      if (newDropIndex > itemsRef.current.length) newDropIndex = itemsRef.current.length;
      
      setDropIndex(newDropIndex);
    },
    [isDragging]
  );

  const handleMouseUp = useCallback(() => {
    if (startIndexRef.current !== null && dropIndex !== null && startIndexRef.current !== dropIndex) {
      const currentItems = itemsRef.current;
      const newItems = [...currentItems];
      const [removed] = newItems.splice(startIndexRef.current, 1);
      
      let insertIndex = dropIndex;
      if (startIndexRef.current < dropIndex) {
        insertIndex = dropIndex - 1;
      }
      
      newItems.splice(insertIndex, 0, removed);
      onReorder(newItems);
    }
    
    setIsDragging(false);
    setDraggedIndex(null);
    setDropIndex(null);
    startIndexRef.current = null;
  }, [dropIndex, onReorder]);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const handleRowMouseDown = useCallback(
    (index: number) => (e: React.MouseEvent) => {
      e.preventDefault();
      startYRef.current = e.clientY;
      startIndexRef.current = index;
      setDraggedIndex(index);
      setDropIndex(index);
      setIsDragging(true);
    },
    []
  );

  return {
    draggedIndex,
    dropIndex,
    handleRowMouseDown,
  };
}
