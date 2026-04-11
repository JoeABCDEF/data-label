import React, { useCallback, useRef, useEffect } from 'react';
import { daysBetween, parseDate } from '../utils/dateUtils';
import type { Task } from '../utils/mockData';
import styles from './TaskRow.module.css';

interface TaskRowProps {
  task: Task;
  index: number;
  timelineStart: Date;
  dayWidth: number;
  isDragging: boolean;
  dragOffsetY: number;
  dropIndex: number | null;
  onBarMouseDown: (e: React.MouseEvent, taskId: string, startDate: string, endDate: string, mode: 'move' | 'resize') => void;
  onRowDragStart: (e: React.MouseEvent, taskId: string, index: number) => void;
  onRowDragOver: (index: number) => void;
}

function darkenColor(hex: string, factor: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const dr = Math.round(r * factor);
  const dg = Math.round(g * factor);
  const db = Math.round(b * factor);
  return '#' + [dr, dg, db].map((c) => Math.max(0, Math.min(255, c)).toString(16).padStart(2, '0')).join('');
}

export const TaskRow: React.FC<TaskRowProps> = ({
  task,
  index,
  timelineStart,
  dayWidth,
  isDragging,
  dragOffsetY,
  dropIndex,
  onBarMouseDown,
  onRowDragStart,
  onRowDragOver,
}) => {
  const barRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);

  const startOffset = daysBetween(timelineStart, parseDate(task.startDate));
  const duration = daysBetween(parseDate(task.startDate), parseDate(task.endDate));
  const barLeft = startOffset * dayWidth;
  const barWidth = duration * dayWidth;
  const progressWidth = (task.progress / 100) * barWidth;
  const darkerColor = darkenColor(task.color, 0.75);

  useEffect(() => {
    if (barRef.current) {
      barRef.current.style.setProperty('--bar-left', barLeft + 'px');
      barRef.current.style.setProperty('--bar-width', barWidth + 'px');
      barRef.current.style.setProperty('--bar-bg', task.color);
    }
  }, [barLeft, barWidth, task.color]);

  useEffect(() => {
    if (progressRef.current) {
      progressRef.current.style.setProperty('--progress-width', progressWidth + 'px');
      progressRef.current.style.setProperty('--progress-bg', darkerColor);
    }
  }, [progressWidth, darkerColor]);

  useEffect(() => {
    if (rowRef.current) {
      if (isDragging) {
        rowRef.current.style.transform = `translateY(${dragOffsetY}px)`;
      } else {
        rowRef.current.style.transform = '';
      }
    }
  }, [isDragging, dragOffsetY]);

  const handleRowDragOver = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      onRowDragOver(index);
    },
    [index, onRowDragOver]
  );

  let rowCls = styles.row;
  if (isDragging) rowCls += ' ' + styles.rowDragging;

  const dropIndicator =
    dropIndex !== null && !isDragging
      ? dropIndex === index
        ? styles.dropIndicatorTop
        : dropIndex === index + 1
          ? styles.dropIndicatorBottom
          : null
      : null;

  return (
    <div
      ref={rowRef}
      className={rowCls}
      onMouseOver={handleRowDragOver}
    >
      <div
        className={styles.taskListCell}
        onMouseDown={(e) => onRowDragStart(e, task.id, index)}
      >
        <span className={styles.taskName}>{task.name}</span>
        <span className={styles.taskAssignee}>{task.assignee}</span>
      </div>
      <div className={styles.timelineCell}>
        <div
          ref={barRef}
          className={styles.bar}
          onMouseDown={(e) => onBarMouseDown(e, task.id, task.startDate, task.endDate, 'move')}
        >
          <div ref={progressRef} className={styles.progressFill} />
          <span className={styles.barLabel}>{task.name}</span>
          <div
            className={styles.resizeHandle}
            onMouseDown={(e) => onBarMouseDown(e, task.id, task.startDate, task.endDate, 'resize')}
          />
        </div>
        {dropIndicator && (
          <div className={`${styles.dropIndicator} ${dropIndicator}`} />
        )}
      </div>
    </div>
  );
};
