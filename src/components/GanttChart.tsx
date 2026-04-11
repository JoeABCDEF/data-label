import React, { useRef, useCallback, useEffect, useState } from 'react';
import { isSameDay } from 'date-fns';
import { addDays, daysBetween, parseDate } from '../utils/dateUtils';
import type { Task } from '../utils/mockData';
import { TimeHeader } from './TimeHeader';
import { TaskRow } from './TaskRow';
import { useTaskDrag, useRowReorder } from '../hooks/useDrag';
import styles from './GanttChart.module.css';

interface GanttChartProps {
  tasks: Task[];
  onTaskUpdate: (id: string, updates: Partial<Pick<Task, 'startDate' | 'endDate'>>) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
}

const DAY_WIDTH = 36;
const ROW_HEIGHT = 48;

export const GanttChart: React.FC<GanttChartProps> = ({ tasks, onTaskUpdate, onReorder }) => {
  const today = new Date();
  const timelineStart = addDays(today, -45);
  const timelineEnd = addDays(today, 45);
  const totalDays = daysBetween(timelineStart, timelineEnd);

  const contentRef = useRef<HTMLDivElement>(null);
  const todayLineRef = useRef<HTMLDivElement>(null);

  const totalWidth = totalDays * DAY_WIDTH;
  const todayOffset = daysBetween(timelineStart, today);
  const todayLeft = 220 + todayOffset * DAY_WIDTH;

  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.style.setProperty('--timeline-width', totalWidth + 220 + 'px');
    }
  }, [totalWidth]);

  useEffect(() => {
    if (todayLineRef.current) {
      todayLineRef.current.style.setProperty('--today-left', todayLeft + 'px');
    }
  }, [todayLeft]);

  const { handleMouseDown } = useTaskDrag({
    dayWidth: DAY_WIDTH,
    timelineStart,
    onTaskUpdate,
  });

  const { handleRowDragStart, getDragOffset, getDragTaskId, setDropIndex, getDropIndex } =
    useRowReorder({ onReorder, rowHeight: ROW_HEIGHT });

  const [dragState, setDragState] = useState<{
    taskId: string | null;
    offsetY: number;
    dropIndex: number | null;
  }>({ taskId: null, offsetY: 0, dropIndex: null });

  const rafRef = useRef<number>(0);

  useEffect(() => {
    let running = true;
    const tick = () => {
      if (!running) return;
      const tid = getDragTaskId();
      const offset = getDragOffset();
      const di = getDropIndex();
      setDragState({ taskId: tid, offsetY: offset, dropIndex: di });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      running = false;
      cancelAnimationFrame(rafRef.current);
    };
  }, [getDragTaskId, getDragOffset, getDropIndex]);

  const handleRowDragOver = useCallback(
    (index: number) => {
      const tid = getDragTaskId();
      if (tid === null) return;
      setDropIndex(index);
    },
    [getDragTaskId, setDropIndex]
  );

  return (
    <div className={styles.container}>
      <div className={styles.scrollArea}>
        <div ref={contentRef} className={styles.timelineContent}>
          <div className={styles.headerRow}>
            <div className={styles.columnHeaderSpacer}>
              任务列表
            </div>
            <TimeHeader timelineStart={timelineStart} totalDays={totalDays} dayWidth={DAY_WIDTH} />
          </div>
          {tasks.map((task, index) => (
            <TaskRow
              key={task.id}
              task={task}
              index={index}
              timelineStart={timelineStart}
              dayWidth={DAY_WIDTH}
              isDragging={dragState.taskId === task.id}
              dragOffsetY={dragState.taskId === task.id ? dragState.offsetY : 0}
              dropIndex={dragState.dropIndex}
              onBarMouseDown={handleMouseDown}
              onRowDragStart={handleRowDragStart}
              onRowDragOver={handleRowDragOver}
            />
          ))}
          <div ref={todayLineRef} className={styles.todayLine} />
        </div>
      </div>
    </div>
  );
};
