# Employee Leave & Availability Management System

A comprehensive web-based application for managing employee leaves and tracking availability.

## Features

- **Employee Functions**
  - Google OAuth authentication
  - Add, edit, and delete leave entries
  - View personal leave calendar
  - Manage Casual and Privilege leaves

- **Admin Functions**
  - Custom credential-based login
  - View all employees and their leaves
  - Month-wise leave filtering
  - Employee availability tracking

## Tech Stack

### Frontend
- React with TypeScript
- React Router for navigation
- Axios for API calls
- Modern CSS with responsive design

### Backend
- Node.js with Express
- TypeScript
- PostgreSQL database
- Google OAuth 2.0
- JWT for session management

## Project Structure

```
Leave Planning System/
├── frontend/          # React frontend application
├── backend/           # Node.js backend API
├── database/          # Database schema and migrations
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- Google OAuth credentials

### Database Setup
1. Create a PostgreSQL database
2. Run the schema creation script from `database/schema.sql`

### Backend Setup
1. Navigate to `backend/` directory
2. Install dependencies: `npm install`
3. Configure environment variables in `.env`
4. Start the server: `npm run dev`

### Frontend Setup
1. Navigate to `frontend/` directory
2. Install dependencies: `npm install`
3. Configure environment variables in `.env`
4. Start the development server: `npm start`

## Environment Variables

### Backend (.env)
```
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/leave_management
JWT_SECRET=your_jwt_secret
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your_admin_password
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000
REACT_APP_GOOGLE_CLIENT_ID=your_google_client_id
```

## Default Admin Credentials
- Username: admin
- Password: (set in backend .env)

## License
MIT
