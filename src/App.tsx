import { useState, useCallback } from 'react';
import { initialTasks } from './utils/mockData';
import type { Task } from './utils/mockData';
import { GanttChart } from './components/GanttChart';
import styles from './App.module.css';

function App() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  const handleTaskUpdate = useCallback((updatedTask: Task) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === updatedTask.id ? updatedTask : task
      )
    );
  }, []);

  const handleReorder = useCallback((newTasks: Task[]) => {
    setTasks(newTasks);
  }, []);

  return (
    <div className={styles.app}>
      <GanttChart
        tasks={tasks}
        onTaskUpdate={handleTaskUpdate}
        onReorder={handleReorder}
      />
    </div>
  );
}

export default App;
