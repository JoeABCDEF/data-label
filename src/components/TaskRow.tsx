import React from 'react';
import type { Task } from '../utils/mockData';
import { parseDate, daysBetween } from '../utils/dateUtils';
import { useTaskDrag } from '../hooks/useDrag';
import styles from './TaskRow.module.css';

interface TaskRowProps {
  task: Task;
  minStartDate: Date;
  dayWidth: number;
  dates: Date[];
  onUpdate: (updated: Task) => void;
}

export function TaskRow({ task, minStartDate, dayWidth, dates, onUpdate }: TaskRowProps) {
  const { isDragging, isResizing, handleBarMouseDown, handleResizeMouseDown } = useTaskDrag({
    task,
    dayWidth,
    minStartDate,
    onUpdate,
  });

  const startDate = parseDate(task.startDate);
  const endDate = parseDate(task.endDate);
  const totalDays = daysBetween(dates[0], dates[dates.length - 1]) + 1;
  
  const startOffset = daysBetween(dates[0], startDate);
  const duration = daysBetween(startDate, endDate) + 1;
  
  const left = startOffset * dayWidth;
  const width = duration * dayWidth;

  const darkenColor = (color: string, amount: number): string => {
    const hex = color.replace('#', '');
    const r = Math.max(0, parseInt(hex.substring(0, 2), 16) * (1 - amount));
    const g = Math.max(0, parseInt(hex.substring(2, 4), 16) * (1 - amount));
    const b = Math.max(0, parseInt(hex.substring(4, 6), 16) * (1 - amount));
    return `#${Math.round(r).toString(16).padStart(2, '0')}${Math.round(g).toString(16).padStart(2, '0')}${Math.round(b).toString(16).padStart(2, '0')}`;
  };

  const darkerColor = darkenColor(task.color, 0.3);
  const progressWidth = (task.progress / 100) * width;

  return (
    <div className={styles.taskRow} style={{ minWidth: `${totalDays * dayWidth}px` }}>
      <div className={styles.gridLines}>
        {dates.map((_, index) => (
          <div
            key={index}
            className={styles.gridLine}
            style={{
              left: `${index * dayWidth}px`,
            }}
          />
        ))}
      </div>
      
      <div
        className={`${styles.taskBar} ${isDragging ? styles.dragging : ''} ${isResizing ? styles.resizing : ''}`}
        style={{
          left: `${left}px`,
          width: `${width}px`,
          backgroundColor: task.color,
        }}
        onMouseDown={handleBarMouseDown}
      >
        {task.progress > 0 && (
          <div
            className={styles.progressOverlay}
            style={{
              width: `${progressWidth}px`,
              backgroundColor: darkerColor,
            }}
          />
        )}
        <span className={styles.taskNameLabel}>{task.name}</span>
        
        <div
          className={styles.resizeHandle}
          onMouseDown={handleResizeMouseDown}
        />
      </div>
    </div>
  );
}
