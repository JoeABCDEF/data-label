import React from 'react';
import styles from './TaskRow.module.css';
import { Task } from '../utils/mockData';
import { useTaskDrag } from '../hooks/useDrag';
import { daysBetween, parseDate } from '../utils/dateUtils';

interface TaskRowProps {
  task: Task;
  onUpdate: (updates: Partial<Task>) => void;
  dayWidth: number;
  timelineStartDate: Date;
  isDragging: boolean;
  isHovered: boolean;
  onDragStart: (e: React.MouseEvent) => void;
  onDragEnter: () => void;
}

const TaskRow: React.FC<TaskRowProps> = ({
  task,
  onUpdate,
  dayWidth,
  timelineStartDate,
  isDragging,
  isHovered,
  onDragStart,
  onDragEnter
}) => {
  const {
    handleMouseDown,
    handleResizeMouseDown
  } = useTaskDrag(task, onUpdate, dayWidth, timelineStartDate);

  const taskStart = parseDate(task.startDate);
  const taskEnd = parseDate(task.endDate);
  const daysFromStart = daysBetween(timelineStartDate, taskStart);
  const taskDuration = daysBetween(taskStart, taskEnd) + 1;
  
  const leftPosition = daysFromStart * dayWidth;
  const width = taskDuration * dayWidth;

  const darkerColor = adjustColor(task.color, -30);

  return (
    <div
      className={`${styles.taskRow} ${isDragging ? styles.dragging : ''}`}
      onMouseEnter={onDragEnter}
    >
      <div
        className={styles.taskListCell}
        onMouseDown={onDragStart}
      >
        <div className={styles.taskName}>{task.name}</div>
        <div className={styles.taskAssignee}>负责人: {task.assignee}</div>
      </div>
      <div className={styles.timelineCell}>
        {isHovered && (
          <div className={styles.dropIndicator} style={{ top: 0 }} />
        )}
        <div
          className={styles.taskBar}
          style={{
            left: leftPosition,
            width: width,
            backgroundColor: task.color
          }}
          onMouseDown={handleMouseDown}
        >
          <div
            className={styles.progressFill}
            style={{
              width: `${task.progress}%`,
              backgroundColor: darkerColor
            }}
          />
          <div className={styles.taskBarText}>{task.name}</div>
          <div
            className={styles.resizeHandle}
            onMouseDown={handleResizeMouseDown}
          />
        </div>
      </div>
    </div>
  );
};

function adjustColor(color: string, amount: number): string {
  const hex = color.replace('#', '');
  const num = parseInt(hex, 16);
  const r = Math.max(0, Math.min(255, (num >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount));
  const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

export default TaskRow;
