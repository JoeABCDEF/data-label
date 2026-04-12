import { useState } from 'react';
import GanttChart from './components/GanttChart';
import { initialTasks, Task } from './utils/mockData';

function App() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const today = new Date();

  const handleUpdateTask = (id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(task => 
      task.id === id ? { ...task, ...updates } : task
    ));
  };

  const handleReorderTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
  };

  return (
    <div style={{ width: '100%', height: '100vh', margin: 0, padding: 0 }}>
      <GanttChart
        tasks={tasks}
        onUpdateTask={handleUpdateTask}
        onReorderTasks={handleReorderTasks}
        today={today}
      />
    </div>
  );
}

export default App;
