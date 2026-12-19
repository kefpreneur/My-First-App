# TaskVero
<img width="1024" height="1024" alt="TaskVero" src="https://github.com/user-attachments/assets/6ffc6176-fc31-42fd-ba25-1a05e27bb292" />

A clean, modern, and beginner-friendly **Task Management** web application built with plain **HTML, CSS, and JavaScript**. Tasks are automatically saved in the browser using `localStorage`, requiring no backend, database, login, or external libraries.

## Live Demo

Try the live application hosted on Vercel: [https://task-vero.vercel.app/](https://task-vero.vercel.app/)

## Features

- **Task Dashboard**: Displays live summary cards for **Total Tasks**, **Pending**, and **Completed** tasks, plus an overall completion badge.
- **Completion Progress Indicator**: Visual progress bar and text readout showing the percentage and count of completed tasks.
- **Add New Tasks**: Simple input form with inline validation to prevent blank task submissions.
- **Task Status Toggle**: Mark tasks as **Complete** or **Incomplete** with clear visual indicators (status badge, checkmark icon, and strikethrough text).
- **Delete Tasks**: Remove individual tasks from the list at any time.
- **Task Filters**: Switch between **All**, **Pending**, and **Completed** views with live item counts on each filter tab.
- **Browser Persistence**: Tasks are stored in `localStorage` (key: `task_manager_tasks_v1`), so your list remains intact after refreshing or reopening the page.
- **Responsive Design**: Clean white-and-blue interface designed for desktop, tablet, and mobile screens.

## Project Structure

```text
My First App/
├── index.html   # Semantic HTML structure (navigation, dashboard, form, task list)
├── styles.css   # White-and-blue theme, card styles, hover states, and responsive layout
├── app.js       # Task state management, DOM rendering, filtering, and localStorage sync
└── README.md    # Project documentation
```

## Getting Started

Because **TaskVero** uses zero build tools or external dependencies, you can run it immediately:

### Option 1: Open Directly in a Browser
1. Clone or download this repository.
2. Open `index.html` in any modern web browser (Chrome, Edge, Firefox, or Safari).

### Option 2: Run with a Local Development Server
If you prefer serving the files over HTTP, run any static server from the project folder—for example:

- **VS Code Live Server**: Right-click `index.html` and select **Open with Live Server**.
- **Python** (if installed):
  ```bash
  python -m http.server 5500
  ```
- **Node.js** (if installed):
  ```bash
  npx serve .
  ```

Then visit `http://localhost:5500/` (or the port shown in your terminal).

## Built With

- **HTML5** — Semantic landmarks, accessible form controls, and ARIA attributes
- **CSS3** — CSS custom properties, Flexbox, CSS Grid, and responsive media queries
- **JavaScript (Vanilla)** — Modular DOM updates, event delegation, and `localStorage` persistence

## Notes

- All task data stays locally in your browser on the device and origin you open the app from.
- Clearing your browser's site data or `localStorage` will reset the saved task list.
