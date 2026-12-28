# TaskFlow — Interactive Kanban Task Manager

A responsive, client-side Kanban task management web application built using **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)** as part of a Front-End Development Internship.

## Live Demo
`https://RaviRajChoudhary22.github.io/taskflow-kanban-app/`

## Key Features
- **Full CRUD Operations**: Create, read, edit, and delete tasks with title, description, priority level, status, and due date.
- **Drag-and-Drop Workflow**: Reorganize tasks smoothly across *To Do*, *In Progress*, and *Completed* columns (plus mobile-friendly quick-move buttons).
- **Real-Time Search & Filtering**: Instantly filter tasks by keyword and priority level.
- **Persistent Client-Side State**: Automatically stores tasks and theme preferences in browser `localStorage`.
- **Dark & Light Mode**: CSS custom properties (`:root` variables) toggle cleanly between themes.
- **Responsive Design**: Adapts from a 3-column desktop board to a stacked mobile layout.

## Tech Stack
- **HTML5** — Semantic markup & accessible modal dialog
- **CSS3** — CSS Grid, Flexbox, Custom Properties, responsive media queries
- **JavaScript (ES6+)** — DOM manipulation, HTML5 Drag & Drop API, `localStorage` API

## Project Structure
```text
taskflow-kanban-app/
├── index.html   # Application layout and modal form
├── style.css    # Responsive styles and dark/light themes
├── script.js    # State management, drag-and-drop, and filtering logic
└── README.md    # Documentation
