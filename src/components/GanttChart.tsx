import React, { useMemo } from 'react';
import styles from './GanttChart.module.css';
import { Task } from '../utils/mockData';
import TimeHeader from './TimeHeader';
import TaskRow from './TaskRow';
import { useRowReorder } from '../hooks/useDrag';
import { eachDayOfInterval } from 'date-fns';
import { daysBetween, addDays } from '../utils/dateUtils';

interface GanttChartProps {
  tasks: Task[];
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onReorderTasks: (newTasks: Task[]) => void;
  today: Date;
}

const GanttChart: React.FC<GanttChartProps> = ({
  tasks,
  onUpdateTask,
  onReorderTasks,
  today
}) => {
  const dayWidth = 40;
  const totalDays = 91;
  
  const timelineStartDate = useMemo(() => addDays(today, -45), [today]);
  const timelineEndDate = useMemo(() => addDays(today, 45), [today]);
  
  const days = useMemo(() => 
    eachDayOfInterval({ start: timelineStartDate, end: timelineEndDate }),
    [timelineStartDate, timelineEndDate]
  );
  
  const todayPosition = useMemo(() => 
    daysBetween(timelineStartDate, today) * dayWidth,
    [timelineStartDate, today, dayWidth]
  );

  const {
    draggedIndex,
    hoverIndex,
    handleDragStart,
    handleDragEnter,
    handleDragEnd
  } = useRowReorder(tasks, onReorderTasks);

  const totalWidth = days.length * dayWidth;

  return (
    <div className={styles.container}>
      <div className={styles.headerWrapper}>
        <div className={styles.headerSpacer} />
        <div className={styles.headerTimeline}>
          <div style={{ width: totalWidth }}>
            <TimeHeader
              startDate={timelineStartDate}
              endDate={timelineEndDate}
              dayWidth={dayWidth}
              today={today}
            />
          </div>
        </div>
      </div>
      
      <div
        className={styles.ganttBody}
        onMouseUp={handleDragEnd}
      >
        <div className={styles.taskList}>
          {tasks.map((task, index) => (
            <div
              key={task.id}
              className={`${styles.taskRow} ${draggedIndex === index ? styles.dragging : ''}`}
              style={{ height: 48 }}
              onMouseEnter={() => handleDragEnter(index)}
            >
              <div
                className={styles.taskListCell}
                onMouseDown={(e) => handleDragStart(e, index)}
              >
                <div className={styles.taskName}>{task.name}</div>
                <div className={styles.taskAssignee}>负责人: {task.assignee}</div>
              </div>
            </div>
          ))}
        </div>
        
        <div className={styles.timelineContainer}>
          <div
            className={styles.timelineScrollContent}
            style={{ width: totalWidth }}
          >
            <div
              className={styles.todayLine}
              style={{ left: todayPosition }}
            />
            
            {tasks.map((task, index) => (
              <TaskRow
                key={task.id}
                task={task}
                onUpdate={(updates) => onUpdateTask(task.id, updates)}
                dayWidth={dayWidth}
                timelineStartDate={timelineStartDate}
                isDragging={draggedIndex === index}
                isHovered={hoverIndex === index}
                onDragStart={(e) => handleDragStart(e, index)}
                onDragEnter={() => handleDragEnter(index)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GanttChart;
