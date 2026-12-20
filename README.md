# TaskFlow

TaskFlow is a responsive task manager for organizing everyday work. Create tasks, set priorities and deadlines, add checklists, search and filter your list, and receive browser reminders at a chosen time.

## Features

- Dashboard counts for tasks to do, due today, completed, and overdue.
- Create, edit, complete, and delete tasks.
- High, medium, and low priority levels.
- Optional category, notes, due date, time estimate, and checklist for each task.
- Search by task title, notes, or category.
- Filter by completion status and priority.
- Optional date and time reminder. TaskFlow asks for browser notification permission and checks reminders while the app is open.
- Responsive layout for desktop and mobile screens.

Tasks currently have two completion states: **To do** and **Completed**. An **In Progress** state is not implemented.

## Technologies

- **Frontend:** React, Vite, JavaScript, CSS, Lucide React, Axios
- **Backend:** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Notifications:** Browser Notifications API

## Application architecture

The React single-page application runs in the browser and calls the Express REST API. The API validates and stores task data in MongoDB. Reminder checks run in the browser while TaskFlow is open.

```mermaid
flowchart LR
    U[User] --> UI[React + Vite frontend\nlocalhost:5173]
    UI -->|Axios /api/tasks| API[Express REST API\nlocalhost:5000]
    API --> DB[(MongoDB)]
    UI -->|Browser Notifications API| N[Task reminders]
```

### Main folders

```text
TaskFlow/
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/     # Task request handlers
│   ├── middleware/      # API error handling
│   ├── models/          # Mongoose task schema
│   ├── routes/          # REST endpoints
│   └── server.js        # Express entry point
├── frontend/
│   └── src/
│       ├── services/    # Axios API client
│       ├── App.jsx      # Task dashboard and interactions
│       └── App.css      # TaskFlow interface styles
└── docs/screenshots/    # Application screenshots
```

## Setup and installation

### Requirements

- Node.js and npm
- A running MongoDB instance (local or hosted)

### Configure the backend

From the project root, install backend dependencies and create the local environment file:

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Edit `backend/.env` and set `MONGODB_URI` to your MongoDB connection string. The example uses a local database at `mongodb://127.0.0.1:27017/taskflow`.

### Install frontend dependencies

Open another terminal from the project root:

```powershell
cd frontend
npm install
```

The frontend uses `http://localhost:5000` as its API by default. To use a different API host, create `frontend/.env` with:

```dotenv
VITE_API_URL=http://localhost:5000
```

## Run the application

Start MongoDB first. Then run the backend and frontend in separate terminals.

**Terminal 1 — backend:**

```powershell
cd backend
npm start
```

The API starts at `http://localhost:5000`.

**Terminal 2 — frontend:**

```powershell
cd frontend
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). To use a reminder, choose a future date and time while creating or editing a task, save it, and allow browser notifications. Reminder notifications are checked while TaskFlow is open; they are not server-scheduled push notifications.

## Screenshot

![TaskFlow task dashboard](docs/screenshots/taskflow-dashboard.png)

## AI development experience using Code0

Code0 was used directly in the development workflow to inspect this repository, explain issues, make code changes, and verify the frontend build. The requests below are summaries of the actual work in this project, with the corresponding outcome.

| Code0 request during development | What changed |
| --- | --- |
| Find out why the page had no styling. | Compared the current JSX class names with `App.css`, found the stylesheet still targeted an older UI, and added styles for the current dashboard. |
| Remove the study planner and make it a general task manager. | Reworked the React screen and copy into a responsive TaskFlow dashboard with a searchable, filterable task list. |
| Find out why a new task could not be saved. | Checked the API and backend connection, found that the server was not running on port 5000, started it, and improved the connection error shown in the frontend. |
| Add a reminder for a task at a chosen time. | Added an optional reminder date/time to the task form and MongoDB model, with browser notifications while the app is open. |
| Add the required project information to the README. | Wrote setup, architecture, feature, Code0 task, and run instructions and captured the running dashboard screenshot. |

### Specific Code0 development tasks

1. **Match styles to rendered components:** inspect selectors and JSX, then style the actual TaskFlow class names.
2. **Replace study-specific UI:** remove weekly planner flows and present a general task manager while retaining task operations.
3. **Trace failed task creation:** follow the request from Axios through Express, verify the local server, and surface useful connection errors.
4. **Persist and notify task reminders:** add reminder timestamps to the form and MongoDB schema, request notification permission, and notify when due.
5. **Document and verify the app:** create a real dashboard screenshot, write setup and architecture documentation, and run the frontend production build.
