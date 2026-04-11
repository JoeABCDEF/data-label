import { addDays, formatDate } from './dateUtils';

export interface Task {
  id: string;
  name: string;
  assignee: string;
  startDate: string;
  endDate: string;
  color: string;
  progress: number;
}

const baseDate = new Date(2026, 3, 11);

const taskDefs: Array<{
  name: string;
  assignee: string;
  startOffset: number;
  duration: number;
  color: string;
  progress: number;
}> = [
  { name: '需求分析', assignee: '张伟', startOffset: -45, duration: 10, color: '#4A90D9', progress: 100 },
  { name: '架构设计', assignee: '李娜', startOffset: -38, duration: 12, color: '#7B68EE', progress: 80 },
  { name: '数据库设计', assignee: '王磊', startOffset: -30, duration: 8, color: '#2ECC71', progress: 60 },
  { name: '后端开发', assignee: '赵阳', startOffset: -22, duration: 20, color: '#E74C3C', progress: 45 },
  { name: '前端开发', assignee: '孙丽', startOffset: -18, duration: 18, color: '#F39C12', progress: 35 },
  { name: 'API 集成', assignee: '周强', startOffset: -5, duration: 14, color: '#1ABC9C', progress: 20 },
  { name: '单元测试', assignee: '吴敏', startOffset: 2, duration: 10, color: '#9B59B6', progress: 10 },
  { name: 'UI 测试', assignee: '郑华', startOffset: 8, duration: 8, color: '#E67E22', progress: 5 },
  { name: '性能优化', assignee: '陈晓', startOffset: 15, duration: 7, color: '#3498DB', progress: 0 },
  { name: '文档编写', assignee: '黄芳', startOffset: 20, duration: 12, color: '#16A085', progress: 0 },
  { name: '部署上线', assignee: '刘洋', startOffset: 30, duration: 5, color: '#C0392B', progress: 0 },
  { name: '项目验收', assignee: '杨静', startOffset: 38, duration: 7, color: '#8E44AD', progress: 0 },
];

function buildTask(def: typeof taskDefs[number], index: number): Task {
  const startDate = addDays(baseDate, def.startOffset);
  const endDate = addDays(startDate, def.duration);
  return {
    id: String(index + 1),
    name: def.name,
    assignee: def.assignee,
    startDate: formatDate(startDate),
    endDate: formatDate(endDate),
    color: def.color,
    progress: def.progress,
  };
}

export const initialTasks: Task[] = taskDefs.map(buildTask);
