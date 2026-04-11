import { format } from 'date-fns';
import styles from './TimeHeader.module.css';

interface TimeHeaderProps {
  days: Date[];
  dayWidth: number;
}

export function TimeHeader({ days, dayWidth }: TimeHeaderProps) {
  const monthGroups: { month: string; days: Date[] }[] = [];
  
  let currentMonth = '';
  let currentGroup: Date[] = [];
  
  days.forEach(day => {
    const monthKey = format(day, 'yyyy-MM');
    if (monthKey !== currentMonth) {
      if (currentGroup.length > 0) {
        monthGroups.push({
          month: format(currentGroup[0], 'yyyy年MM月'),
          days: currentGroup
        });
      }
      currentMonth = monthKey;
      currentGroup = [day];
    } else {
      currentGroup.push(day);
    }
  });
  
  if (currentGroup.length > 0) {
    monthGroups.push({
      month: format(currentGroup[0], 'yyyy年MM月'),
      days: currentGroup
    });
  }

  return (
    <div className={styles.header}>
      <div className={styles.monthRow}>
        {monthGroups.map((group, i) => (
          <div
            key={i}
            className={styles.monthCell}
            style={{ width: `${group.days.length * dayWidth}px` }}
          >
            {group.month}
          </div>
        ))}
      </div>
      <div className={styles.dayRow}>
        {days.map((day, i) => (
          <div
            key={i}
            className={styles.dayCell}
            style={{ width: `${dayWidth}px` }}
          >
            {format(day, 'd')}
          </div>
        ))}
      </div>
    </div>
  );
}
