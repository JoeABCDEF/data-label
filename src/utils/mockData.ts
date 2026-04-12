import { formatDate, addDays } from './dateUtils';

export interface Task {
  id: string;
  name: string;
  assignee: string;
  startDate: string;
  endDate: string;
  color: string;
  progress: number;
}

const today = new Date();

const taskNames = [
  '需求分析',
  'UI 设计稿',
  '前端开发',
  '后端接口开发',
  '数据库设计',
  'API 文档编写',
  '单元测试',
  '集成测试',
  '性能优化',
  '代码审查',
  '部署上线',
  '用户培训'
];

const assignees = [
  '张三',
  '李四',
  '王五',
  '赵六',
  '钱七',
  '孙八'
];

const colors = [
  '#3498db',
  '#2ecc71',
  '#e74c3c',
  '#f39c12',
  '#9b59b6',
  '#1abc9c',
  '#e67e22',
  '#34495e',
  '#27ae60',
  '#d35400',
  '#8e44ad',
  '#2980b9'
];

function createTasks(): Task[] {
  const tasks: Task[] = [];
  for (let i = 0; i < 12; i++) {
    const startOffset = -30 + Math.floor(Math.random() * 60);
    const duration = 3 + Math.floor(Math.random() * 18);
    const startDateVal = addDays(today, startOffset);
    const endDateVal = addDays(startDateVal, duration);
    
    tasks.push({
      id: `task-${i + 1}`,
      name: taskNames[i],
      assignee: assignees[i % assignees.length],
      startDate: formatDate(startDateVal),
      endDate: formatDate(endDateVal),
      color: colors[i],
      progress: Math.floor(Math.random() * 101)
    });
  }
  return tasks;
}

export const initialTasks: Task[] = createTasks();
