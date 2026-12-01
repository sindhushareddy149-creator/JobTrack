# JobTrack – Job Application Tracker

JobTrack is a MERN stack web application designed to help users organize and manage their job application journey in one place.

It provides a centralized dashboard to track applications, monitor progress, manage assessment and interview schedules, and prepare for upcoming interviews.

## Features

- **User Authentication:** Secure registration and login using JWT authentication and password hashing with bcrypt.
- **Application Management:** Add, view, update, and delete job applications.
- **Dashboard & Analytics:** View application statistics, recent applications, and visual analytics.
- **Search & Filtering:** Search applications, filter by status, sort results, and navigate through paginated records.
- **Real-Time Notifications:** Receive assessment and interview reminders using Socket.IO.
- **Calendar Integration:** View upcoming assessments and interviews in a calendar.
- **Interview Preparation Checklist:** Create and manage preparation tasks for individual applications.
- **CSV Export:** Export application records, including status-based exports.

## Tech Stack

**Frontend**
- React.js
- Vite
- React Router
- Axios
- Recharts
- React Big Calendar
- Socket.IO Client

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcrypt
- Socket.IO
- node-cron

## Screenshots

### Dashboard
![JobTrack Dashboard](screenshots/dashboard.png)

### Applications
![Applications Page](screenshots/applications.png)

### Calendar
![Calendar Page](screenshots/calendar.png)

### Notifications
![Notifications Page](screenshots/notifications.png)

### Interview Preparation
![Preparation Checklist](screenshots/preparation.png)

## Project Structure

```text
JobTrack/
├── frontend/
│   └── src/
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── services/
│   └── config/
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB database

### Installation

1. Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

2. Navigate to the project folder:

```bash
cd JobTrack
```

3. Install backend dependencies:

```bash
cd backend
npm install
```

4. Install frontend dependencies:

```bash
cd ../frontend
npm install
```

### Environment Variables

Configure the backend environment variables in a `.env` file.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Never commit your actual `.env` file or secrets to GitHub.

### Running the Application

Start the backend:

```bash
cd backend
npm run dev
```

Start the frontend in another terminal:

```bash
cd frontend
npm run dev
```

Open the local frontend URL displayed by Vite in your browser.

## Future Enhancements

- Kanban board with drag-and-drop application management.
- Email-based assessment and interview reminders.
- Password reset functionality.

## Author

Developed as a full-stack web development project.