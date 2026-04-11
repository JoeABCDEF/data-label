# 甘特图项目管理工具

一个基于 React + TypeScript + Vite 构建的可交互甘特图项目管理工具。

## 功能特性

- **任务列表**：左侧固定宽度 220px 显示任务名称和负责人
- **时间轴**：右侧可横向滚动的时间轴，每行高度 48px
- **日期表头**：两行表头，第一行按月分组，第二行显示每天日期
- **今天标记**：红色竖线标记今天的日期
- **任务条**：彩色任务条显示任务时长，内部显示进度百分比
- **拖拽交互**：
  - 拖拽任务条左右移动，调整任务时间范围
  - 拖拽任务条右边缘调整结束日期
  - 拖拽左侧任务列表上下排序

## 技术栈

- React 19
- TypeScript
- Vite
- date-fns（日期处理）
- CSS Modules（样式）

## 安装依赖

```bash
npm install
```

## 启动开发服务器

```bash
npm run dev
```

启动后在浏览器中访问显示的地址即可使用。

## 构建生产版本

```bash
npm run build
```

## 预览生产版本

```bash
npm run preview
```

## 项目结构

```
src/
├── components/
│   ├── GanttChart.tsx       # 整体布局组件
│   ├── GanttChart.module.css
│   ├── TimeHeader.tsx        # 时间轴表头组件
│   ├── TimeHeader.module.css
│   ├── TaskRow.tsx           # 任务行组件
│   └── TaskRow.module.css
├── hooks/
│   └── useDrag.ts            # 拖拽逻辑自定义 hook
├── utils/
│   ├── dateUtils.ts          # 日期工具函数
│   └── mockData.ts           # 静态数据和类型定义
├── App.tsx                    # 主应用组件
├── App.module.css
├── main.tsx                   # 入口文件
└── index.css                  # 全局样式
```
