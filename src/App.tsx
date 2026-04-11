import { useState } from 'react';
import type { Task } from './utils/mockData';
import { initialTasks } from './utils/mockData';
import { GanttChart } from './components/GanttChart';
import styles from './App.module.css';

const DAY_WIDTH = 48;

function App() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  const handleUpdateTask = (taskId: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, ...updates } : task
    ));
  };

  const handleReorderTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
  };

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1 className={styles.title}>项目甘特图</h1>
      </header>
      <main className={styles.main}>
        <GanttChart
          tasks={tasks}
          onUpdateTask={handleUpdateTask}
          onReorderTasks={handleReorderTasks}
          dayWidth={DAY_WIDTH}
        />
      </main>
    </div>
  );
}

export default App;
