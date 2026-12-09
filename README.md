# VIT Chennai Hostel Complaint Management System

A full-stack web application designed to simplify and streamline hostel complaint management at VIT Chennai. The portal provides a centralized platform for students to raise complaints, administrators to assign them to appropriate staff, and staff members to manage and resolve assigned complaints.

## Project Overview

The Hostel Complaint Management System replaces the traditional manual complaint-handling process with a digital platform that improves transparency, complaint tracking, communication, and maintenance management.

The system provides separate role-based access for Students, Admin, and Staff.

## Key Features

- Role-based authentication and authorization.
- Student complaint registration and tracking.
- Unique complaint ID generation.
- Complaint categorization and priority management.
- Image and document evidence uploads.
- Admin complaint assignment to department staff.
- Staff complaint progress updates and resolution.
- Complaint reopening when necessary.
- Student feedback and ratings after resolution.
- Notifications and complaint reports.
- Complaint history and status monitoring.

## User Modules

### 1. Student Module
- Register and log in.
- Submit hostel-related complaints.
- Select complaint category and priority.
- Upload supporting evidence.
- Track complaint status and history.
- Confirm resolution and provide feedback.

### 2. Complaint Module
- Generate unique complaint IDs.
- Store complaint descriptions and details.
- Categorize and prioritize complaints.
- Manage complaint assignments.
- Track complaint progress and history.
- Support complaint reopening.

### 3. Admin Module
- Manage student and staff records.
- Manage complaint categories.
- View and monitor all complaints.
- Assign complaints to appropriate staff.
- Monitor complaint progress.
- View reports and statistics.

### 4. Staff Module
- View assigned complaints.
- Access complaint details.
- Update complaint progress.
- Mark complaints as resolved.

### 5. Feedback Module
- Submit ratings after resolution.
- Provide comments.
- Maintain feedback records.
- Allow administrators to review feedback.

## Complaint Categories

- Wi-Fi
- Electrical
- Furniture
- Laundry
- Cleaning
- Mess
- Plumbing
- General

## Complaint Workflow

1. Submitted
2. Assigned
3. In Progress
4. Resolved
5. Student Confirmed
6. Closed

Students can also reopen complaints when necessary.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS |
| Backend | Node.js, Express, TypeScript |
| API | REST API, Axios |
| Authentication | JWT, bcryptjs |
| Current Storage | JSON (`hostel_db.json`) |
| Future Database Migration | MySQL, Sequelize |

## Project Structure

```text
VIT-Hostel-Complaint-Management-System/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── seeds/
│   │   └── server.ts
│   ├── package.json
│   └── tsconfig.json
│
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### Backend Setup

```bash
cd backend
npm install
npm run dev
```

Configure the required environment variables using the provided `.env.example` file before starting the backend.

## Future Enhancements

- MySQL database integration using Sequelize.
- Email and real-time notification support.
- Advanced complaint analytics.
- Improved complaint reporting and monitoring.

## Project Information

**Project Title:** Hostel Complaint Management System

**Institution:** VIT Chennai

**Course:** Software Engineering Lab

**Academic Year:** 2026–2027

---

Developed as a web-based solution to improve hostel complaint management through technology.
