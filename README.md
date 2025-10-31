# Mini Project Manager

A full-stack project management application built with .NET 8 and React + TypeScript.

## Features

- 🔐 User Authentication (JWT)
- 📋 Project Management (Create, Read, Delete)
- ✅ Task Management (Create, Update, Delete, Complete)
- 🎨 Modern UI with Tailwind CSS
- 💾 SQLite Database

## Tech Stack

### Backend
- .NET 8 Web API
- Entity Framework Core
- SQLite
- JWT Authentication
- BCrypt for password hashing

### Frontend
- React 18
- TypeScript
- Tailwind CSS
- Axios
- Lucide React (icons)

## Prerequisites

- .NET 8 SDK
- Node.js 16+
- npm or yarn

## Installation

### Backend Setup

1. Navigate to backend directory:
```bash
cd ProjectManager.API
```

2. Restore packages:
```bash
dotnet restore
```

3. Run the API:
```bash
dotnet run
```

The API will start at `http://localhost:5086`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file with:
```
REACT_APP_API_URL=http://localhost:5086/api
```

4. Start the development server:
```bash
npm start
```

The app will open at `http://localhost:3000`

## Usage

1. Register a new account
2. Login with your credentials
3. Create projects
4. Add tasks to your projects
5. Mark tasks as complete
6. Delete tasks and projects

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Projects
- `GET /api/projects` - Get all user projects
- `POST /api/projects` - Create new project
- `GET /api/projects/{id}` - Get project by ID
- `DELETE /api/projects/{id}` - Delete project

### Tasks
- `POST /api/projects/{projectId}/tasks` - Create task
- `PUT /api/tasks/{taskId}` - Update task
- `DELETE /api/tasks/{taskId}` - Delete task


## Author

Aayush Sharma