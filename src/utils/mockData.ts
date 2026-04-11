import { formatDate, addDays, parseDate } from './dateUtils';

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
const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316', '#6366f1', '#14b8a6', '#eab308', '#84cc16'];
const assignees = ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十', '郑九', '冯十', '陈七', '褚八'];
const taskNames = [
  '需求分析', '原型设计', '技术调研', '数据库设计', 'API 设计',
  '前端开发', '后端开发', '接口联调', '单元测试', '集成测试',
  '性能优化', '部署上线'
];

const taskRanges: { startOffset: number; duration: number }[] = [
  { startOffset: -40, duration: 8 },
  { startOffset: -30, duration: 12 },
  { startOffset: -20, duration: 7 },
  { startOffset: -10, duration: 15 },
  { startOffset: -5, duration: 6 },
  { startOffset: 0, duration: 18 },
  { startOffset: 2, duration: 20 },
  { startOffset: 10, duration: 10 },
  { startOffset: 15, duration: 5 },
  { startOffset: 20, duration: 16 },
  { startOffset: 30, duration: 9 },
  { startOffset: 35, duration: 11 },
];

export const initialTasks: Task[] = taskRanges.map((range, index) => {
  const startDate = addDays(today, range.startOffset);
  const endDate = addDays(startDate, range.duration);
  
  return {
    id: `task-${index + 1}`,
    name: taskNames[index],
    assignee: assignees[index],
    startDate: formatDate(startDate),
    endDate: formatDate(endDate),
    color: colors[index],
    progress: Math.floor(Math.random() * 100),
  };
});
