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
  'UI 设计',
  '前端开发',
  '后端开发',
  '数据库设计',
  'API 接口开发',
  '单元测试',
  '集成测试',
  '性能优化',
  '文档编写',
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
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#06b6d4',
  '#ec4899',
  '#6366f1',
  '#14b8a6',
  '#f97316',
  '#84cc16',
  '#eab308'
];

function generateRandomDate(offsetRange: number = 45): Date {
  const randomOffset = Math.floor(Math.random() * (offsetRange * 2 + 1)) - offsetRange;
  return addDays(today, randomOffset);
}

export const initialTasks: Task[] = [];

for (let i = 0; i < 12; i++) {
  const duration = Math.floor(Math.random() * 18) + 3;
  const startDate = generateRandomDate(45);
  const endDate = addDays(startDate, duration);
  
  initialTasks.push({
    id: `task-${i + 1}`,
    name: taskNames[i],
    assignee: assignees[i % assignees.length],
    startDate: formatDate(startDate),
    endDate: formatDate(endDate),
    color: colors[i],
    progress: Math.floor(Math.random() * 101)
  });
}
