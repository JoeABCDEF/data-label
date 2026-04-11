import React, { useRef, useCallback, useEffect, useState } from 'react';
import { isSameDay } from 'date-fns';
import type { Task } from '../utils/mockData';
import { parseDate, daysBetween, addDays, formatDate } from '../utils/dateUtils';
import { useRowReorder } from '../hooks/useDrag';
import { TimeHeader } from './TimeHeader';
import { TaskRow } from './TaskRow';
import styles from './GanttChart.module.css';

interface GanttChartProps {
  tasks: Task[];
  onTaskUpdate: (updated: Task) => void;
  onReorder: (newTasks: Task[]) => void;
}

const DAY_WIDTH = 40;
const DATE_RANGE_DAYS = 90;

export function GanttChart({ tasks, onTaskUpdate, onReorder }: GanttChartProps) {
  const today = new Date();
  const halfRange = Math.floor(DATE_RANGE_DAYS / 2);
  const startDate = addDays(today, -halfRange);
  const endDate = addDays(today, halfRange);
  
  const dates: Date[] = [];
  for (let i = 0; i <= daysBetween(startDate, endDate); i++) {
    dates.push(addDays(startDate, i));
  }
  
  const { draggedIndex, dropIndex, handleRowMouseDown } = useRowReorder({
    items: tasks,
    onReorder,
  });

  const taskListBodyRef = useRef<HTMLDivElement>(null);
  const timeAxisBodyRef = useRef<HTMLDivElement>(null);
  const timeAxisHeaderRef = useRef<HTMLDivElement>(null);

  const isSyncingRef = useRef(false);

  const handleTaskListScroll = useCallback(() => {
    if (isSyncingRef.current || !taskListBodyRef.current || !timeAxisBodyRef.current) return;
    
    isSyncingRef.current = true;
    timeAxisBodyRef.current.scrollTop = taskListBodyRef.current.scrollTop;
    isSyncingRef.current = false;
  }, []);

  const handleTimeAxisBodyScroll = useCallback(() => {
    if (isSyncingRef.current || !taskListBodyRef.current || !timeAxisBodyRef.current || !timeAxisHeaderRef.current) return;
    
    isSyncingRef.current = true;
    taskListBodyRef.current.scrollTop = timeAxisBodyRef.current.scrollTop;
    timeAxisHeaderRef.current.scrollLeft = timeAxisBodyRef.current.scrollLeft;
    isSyncingRef.current = false;
  }, []);

  let todayPosition = -1;
  for (let i = 0; i < dates.length; i++) {
    if (isSameDay(dates[i], today)) {
      todayPosition = i;
      break;
    }
  }

  const totalWidth = dates.length * DAY_WIDTH;

  return (
    <div className={styles.ganttChart}>
      <div className={styles.taskList}>
        <div className={styles.taskListHeader}>任务列表</div>
        <div 
          className={styles.taskListBody}
          ref={taskListBodyRef}
          onScroll={handleTaskListScroll}
        >
          {tasks.map((task, index) => {
            const isDragged = draggedIndex === index;
            const showDropBefore = dropIndex !== null && dropIndex === index && !isDragged;
            
            return (
              <React.Fragment key={task.id}>
                {showDropBefore && (
                  <div
                    className={styles.dropIndicator}
                    style={{
                      top: `${index * 48}px`,
                    }}
                  />
                )}
                <div
                  className={`${styles.taskListItem} ${isDragged ? styles.dragging : ''}`}
                  onMouseDown={handleRowMouseDown(index)}
                  style={{
                    opacity: isDragged ? 0.5 : 1,
                  }}
                >
                  <div className={styles.taskName}>{task.name}</div>
                  <div className={styles.taskAssignee}>{task.assignee}</div>
                </div>
              </React.Fragment>
            );
          })}
          {dropIndex !== null && dropIndex === tasks.length && (
            <div
              className={styles.dropIndicator}
              style={{
                top: `${tasks.length * 48}px`,
              }}
            />
          )}
        </div>
      </div>
      
      <div className={styles.timeAxisContainer}>
        <div 
          className={styles.timeAxisHeader}
          ref={timeAxisHeaderRef}
        >
          <div style={{ width: `${totalWidth}px` }}>
            <TimeHeader dates={dates} dayWidth={DAY_WIDTH} />
          </div>
        </div>
        
        <div 
          className={styles.timeAxisBody}
          ref={timeAxisBodyRef}
          onScroll={handleTimeAxisBodyScroll}
        >
          <div style={{ minWidth: `${totalWidth}px`, position: 'relative' }}>
            {todayPosition >= 0 && (
              <div
                className={styles.todayLine}
                style={{
                  left: `${todayPosition * DAY_WIDTH + DAY_WIDTH / 2}px`,
                }}
              />
            )}
            
            {tasks.map((task, index) => (
              <TaskRow
                key={task.id}
                task={task}
                minStartDate={dates[0]}
                dayWidth={DAY_WIDTH}
                dates={dates}
                onUpdate={onTaskUpdate}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
