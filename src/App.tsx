import { useState, useCallback } from 'react';
import { initialTasks } from './utils/mockData';
import type { Task } from './utils/mockData';
import { GanttChart } from './components/GanttChart';
import styles from './App.module.css';

function App() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  const handleTaskUpdate = useCallback(
    (id: string, updates: Partial<Pick<Task, 'startDate' | 'endDate'>>) => {
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
      );
    },
    []
  );

  const handleReorder = useCallback((fromIndex: number, toIndex: number) => {
    setTasks((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }, []);

  return (
    <div className={styles.app}>
      <div className={styles.titleBar}>甘特图项目管理工具</div>
      <div className={styles.chartArea}>
        <GanttChart tasks={tasks} onTaskUpdate={handleTaskUpdate} onReorder={handleReorder} />
      </div>
    </div>
  );
}

export default App;
