import React, { useRef, useEffect } from 'react';
import { format, isWeekend, isSameDay } from 'date-fns';
import { addDays } from '../utils/dateUtils';
import styles from './TimeHeader.module.css';

interface MonthGroup {
  label: string;
  days: number;
  ref: React.RefObject<HTMLDivElement | null>;
}

interface DayItem {
  date: Date;
  isWeekend: boolean;
  isToday: boolean;
  ref: React.RefObject<HTMLDivElement | null>;
}

interface TimeHeaderProps {
  timelineStart: Date;
  totalDays: number;
  dayWidth: number;
}

export const TimeHeader: React.FC<TimeHeaderProps> = ({ timelineStart, totalDays, dayWidth }) => {
  const today = new Date();

  const days: DayItem[] = [];
  for (let i = 0; i < totalDays; i++) {
    const d = addDays(timelineStart, i);
    days.push({
      date: d,
      isWeekend: isWeekend(d),
      isToday: isSameDay(d, today),
      ref: React.createRef<HTMLDivElement>(),
    });
  }

  const monthGroups: MonthGroup[] = [];
  for (const day of days) {
    const monthLabel = format(day.date, 'yyyy年M月');
    const last = monthGroups[monthGroups.length - 1];
    if (last && last.label === monthLabel) {
      last.days += 1;
    } else {
      monthGroups.push({ label: monthLabel, days: 1, ref: React.createRef<HTMLDivElement>() });
    }
  }

  useEffect(() => {
    for (const g of monthGroups) {
      if (g.ref.current) {
        g.ref.current.style.setProperty('--cell-width', g.days * dayWidth + 'px');
      }
    }
    for (const d of days) {
      if (d.ref.current) {
        d.ref.current.style.setProperty('--cell-width', dayWidth + 'px');
      }
    }
  });

  return (
    <div className={styles.headerContainer}>
      <div className={styles.monthRow}>
        {monthGroups.map((g, i) => (
          <div key={i} ref={g.ref} className={styles.monthCell}>
            {g.label}
          </div>
        ))}
      </div>
      <div className={styles.dayRow}>
        {days.map((d, i) => {
          let cls = styles.dayCell;
          if (d.isToday) cls += ' ' + styles.dayCellToday;
          else if (d.isWeekend) cls += ' ' + styles.dayCellWeekend;
          return (
            <div key={i} ref={d.ref} className={cls}>
              {format(d.date, 'd')}
            </div>
          );
        })}
      </div>
    </div>
  );
};
