import React from 'react';
import styles from './TimeHeader.module.css';
import { format, getDate, eachDayOfInterval, startOfMonth, endOfMonth } from 'date-fns';
import { daysBetween } from '../utils/dateUtils';

interface TimeHeaderProps {
  startDate: Date;
  endDate: Date;
  dayWidth: number;
  today: Date;
}

const TimeHeader: React.FC<TimeHeaderProps> = ({ startDate, endDate, dayWidth, today }) => {
  const days = eachDayOfInterval({ start: startDate, end: endDate });
  
  const monthGroups: { month: Date; days: Date[] }[] = [];
  let currentMonth = startOfMonth(startDate);
  let currentGroup: Date[] = [];
  
  days.forEach(day => {
    if (startOfMonth(day).getTime() !== currentMonth.getTime()) {
      monthGroups.push({ month: currentMonth, days: currentGroup });
      currentMonth = startOfMonth(day);
      currentGroup = [day];
    } else {
      currentGroup.push(day);
    }
  });
  if (currentGroup.length > 0) {
    monthGroups.push({ month: currentMonth, days: currentGroup });
  }

  return (
    <div className={styles.headerContainer}>
      <div className={styles.monthRow}>
        {monthGroups.map((group, idx) => (
          <div
            key={idx}
            className={styles.monthCell}
            style={{ width: group.days.length * dayWidth }}
          >
            {format(group.month, 'yyyy年MM月')}
          </div>
        ))}
      </div>
      <div className={styles.dayRow}>
        {days.map((day, idx) => {
          const isToday = day.toDateString() === today.toDateString();
          return (
            <div
              key={idx}
              className={`${styles.dayCell} ${isToday ? styles.todayCell : ''}`}
              style={{ width: dayWidth }}
            >
              {getDate(day)}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TimeHeader;
