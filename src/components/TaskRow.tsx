import type { Task } from '../utils/mockData';
import { useTaskDrag } from '../hooks/useDrag';
import { parseDate, daysBetween } from '../utils/dateUtils';
import styles from './TaskRow.module.css';

interface TaskRowProps {
  task: Task;
  dayWidth: number;
  timelineStartDate: Date;
  onUpdate: (updates: Partial<Task>) => void;
  isDraggingRow?: boolean;
}

export function TaskRow({
  task,
  dayWidth,
  timelineStartDate,
  onUpdate,
  isDraggingRow
}: TaskRowProps) {
  const { isDragging, isResizing, handleMouseDown, handleResizeMouseDown } = useTaskDrag({
    task,
    onUpdate,
    dayWidth
  });

  const startDate = parseDate(task.startDate);
  const endDate = parseDate(task.endDate);
  const daysFromStart = daysBetween(timelineStartDate, startDate);
  const duration = daysBetween(startDate, endDate);

  const barLeft = daysFromStart * dayWidth;
  const barWidth = duration * dayWidth;

  const darkerColor = adjustColor(task.color, -30);

  return (
    <div
      className={styles.row}
      style={{ opacity: isDraggingRow ? 0.5 : 1 }}
    >
      <div
        className={styles.taskBar}
        style={{
          left: `${barLeft}px`,
          width: `${barWidth}px`,
          backgroundColor: task.color,
          cursor: isDragging || isResizing ? 'grabbing' : 'grab'
        }}
        onMouseDown={handleMouseDown}
      >
        <div
          className={styles.progressBar}
          style={{
            width: `${task.progress}%`,
            backgroundColor: darkerColor
          }}
        />
        <div className={styles.taskName}>
          {task.name}
        </div>
        <div
          className={styles.resizeHandle}
          onMouseDown={handleResizeMouseDown}
        />
      </div>
    </div>
  );
}

function adjustColor(color: string, amount: number): string {
  const hex = color.replace('#', '');
  const r = Math.max(0, Math.min(255, parseInt(hex.substr(0, 2), 16) + amount));
  const g = Math.max(0, Math.min(255, parseInt(hex.substr(2, 2), 16) + amount));
  const b = Math.max(0, Math.min(255, parseInt(hex.substr(4, 2), 16) + amount));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}
