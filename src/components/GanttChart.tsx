import { useMemo } from 'react';
import type { Task } from '../utils/mockData';
import { addDays } from '../utils/dateUtils';
import { TimeHeader } from './TimeHeader';
import { TaskRow } from './TaskRow';
import { useRowReorder } from '../hooks/useDrag';
import styles from './GanttChart.module.css';

interface GanttChartProps {
  tasks: Task[];
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  onReorderTasks: (newTasks: Task[]) => void;
  dayWidth: number;
}

export function GanttChart({
  tasks,
  onUpdateTask,
  onReorderTasks,
  dayWidth
}: GanttChartProps) {
  const today = new Date();
  const timelineStartDate = addDays(today, -45);
  const timelineEndDate = addDays(today, 45);

  const days = useMemo(() => {
    const result: Date[] = [];
    let current = new Date(timelineStartDate);
    while (current <= timelineEndDate) {
      result.push(new Date(current));
      current = addDays(current, 1);
    }
    return result;
  }, [timelineStartDate, timelineEndDate]);

  const { dragIndex, dropIndex, handleRowMouseDown } = useRowReorder({
    tasks,
    onReorder: onReorderTasks
  });

  const todayIndex = useMemo(() => {
    return days.findIndex(d => {
      return d.toDateString() === today.toDateString();
    });
  }, [days, today]);

  const timelineWidth = days.length * dayWidth;

  return (
    <div className={styles.container}>
      <div className={styles.taskList}>
        <div className={styles.listHeader}>任务列表</div>
        <div className={styles.listBody}>
          {tasks.map((task, index) => (
            <div
              key={task.id}
              className={styles.listRow}
              style={{ opacity: dragIndex === index ? 0.5 : 1 }}
              onMouseDown={(e) => handleRowMouseDown(index, e)}
            >
              <div className={styles.listTaskName}>{task.name}</div>
              <div className={styles.listAssignee}>{task.assignee}</div>
            </div>
          ))}
        </div>
      </div>
      <div className={styles.timelineContainer}>
        <div className={styles.timelineScroll}>
          <div className={styles.timelineContent} style={{ width: `${timelineWidth}px` }}>
            <TimeHeader days={days} dayWidth={dayWidth} />
            <div
              className={styles.rowsContainer}
              style={{ width: `${timelineWidth}px` }}
            >
              {todayIndex !== -1 && (
                <div
                  className={styles.todayLine}
                  style={{ left: `${todayIndex * dayWidth}px` }}
                />
              )}
              {tasks.map((task, index) => (
                <div key={task.id} className={styles.rowWrapper}>
                  {dropIndex === index && dragIndex !== null && dragIndex !== index && (
                    <div className={styles.dropIndicator} />
                  )}
                  <TaskRow
                    task={task}
                    dayWidth={dayWidth}
                    timelineStartDate={timelineStartDate}
                    onUpdate={(updates) => onUpdateTask(task.id, updates)}
                    isDraggingRow={dragIndex === index}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
