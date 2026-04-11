import React from 'react';
import { format, getMonth, getYear, isWeekend, isSameDay } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import styles from './TimeHeader.module.css';

interface TimeHeaderProps {
  dates: Date[];
  dayWidth: number;
}

interface MonthGroup {
  month: number;
  year: number;
  dayCount: number;
  startIndex: number;
}

export function TimeHeader({ dates, dayWidth }: TimeHeaderProps) {
  const today = new Date();
  
  const monthGroups: MonthGroup[] = [];
  if (dates.length > 0) {
    let currentMonth = getMonth(dates[0]);
    let currentYear = getYear(dates[0]);
    let count = 1;
    let startIndex = 0;
    
    for (let i = 1; i < dates.length; i++) {
      const month = getMonth(dates[i]);
      const year = getYear(dates[i]);
      
      if (month !== currentMonth || year !== currentYear) {
        monthGroups.push({
          month: currentMonth,
          year: currentYear,
          dayCount: count,
          startIndex,
        });
        currentMonth = month;
        currentYear = year;
        count = 1;
        startIndex = i;
      } else {
        count++;
      }
    }
    
    monthGroups.push({
      month: currentMonth,
      year: currentYear,
      dayCount: count,
      startIndex,
    });
  }

  return (
    <div className={styles.timeHeader}>
      <div className={styles.monthRow}>
        {monthGroups.map((group, index) => (
          <div
            key={`${group.year}-${group.month}-${index}`}
            className={styles.monthCell}
            style={{
              width: `${group.dayCount * dayWidth}px`,
            }}
          >
            {format(new Date(group.year, group.month, 1), 'yyyy年MM月', { locale: zhCN })}
          </div>
        ))}
      </div>
      <div className={styles.dayRow}>
        {dates.map((date, index) => {
          const isWeekendDay = isWeekend(date);
          const isToday = isSameDay(date, today);
          
          return (
            <div
              key={index}
              className={`${styles.dayCell} ${isWeekendDay ? styles.weekend : ''} ${isToday ? styles.today : ''}`}
              style={{
                width: `${dayWidth}px`,
              }}
            >
              {format(date, 'd')}
            </div>
          );
        })}
      </div>
    </div>
  );
}
