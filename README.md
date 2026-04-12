# 可交互甘特图项目管理工具

这是一个从零搭建的可交互甘特图项目管理工具，使用 React + TypeScript + Vite 开发。

## 功能特性

- 左侧固定任务列表区（220px），显示任务名称和负责人
- 右侧时间轴区域，横轴为日期，纵轴为任务行
- 时间轴顶部两行表头：第一行按月分组，第二行显示日期
- 今天用红色竖线标记
- 任务条支持拖拽移动
- 任务条右边缘支持拖拽调整大小
- 左侧任务列表支持拖拽排序
- 任务条显示进度百分比

## 技术栈

- React 18
- TypeScript
- Vite
- date-fns（日期处理）
- CSS Modules

## 安装和运行

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 项目结构

```
src/
├── utils/
│   ├── dateUtils.ts    # 日期工具函数
│   └── mockData.ts     # 模拟数据和类型定义
├── hooks/
│   └── useDrag.ts      # 拖拽相关的自定义 hook
├── components/
│   ├── GanttChart.tsx  # 整体布局组件
│   ├── GanttChart.module.css
│   ├── TaskRow.tsx     # 任务行组件
│   ├── TaskRow.module.css
│   ├── TimeHeader.tsx  # 时间轴表头组件
│   └── TimeHeader.module.css
├── App.tsx             # 应用主组件
└── index.css           # 全局样式
```
