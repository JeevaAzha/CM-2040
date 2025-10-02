# EventSphere – Event Management System

EventSphere is a full-stack event management platform developed for the CM2040 DNW midterm coursework.
It enables organisers to create, manage, and publish events, while attendees can browse and book available sessions with real-time availability.

## Features

- Organiser dashboard to manage draft and published events
- Attendee portal to view and book events with dynamic availability
- Multiple ticket types (Standard, Student, Senior) per event
- Sold-out logic with visual indicators
- Theme switching between light and dark modes
- Booking progress bars and disabled state for full events

## Setup Instructions

1. **Install dependencies**

   Make sure you are using Node.js 16+ and npm 8+, then run:

   ```bash
   npm install
   ```

2. **Build the database**

   ```bash
   npm run build-db
   ```

   *(Windows users may use `npm run build-db-win` if provided.)*

3. **Start the application**

   ```bash
   npm start
   ```

4. **Open the application**

   Navigate to `http://localhost:3000/` in your browser.

## Login Credentials

Use the following demo accounts to access the system:

### Organiser Account
- **Email:** organiser@example.com
- **Password:** 1234

### Attendee Account
- **Email:** attendee@example.com
- **Password:** 1234

## Project Structure

- `index.js`: App entry point, middleware setup
- `routes/`: Express route handlers (organiser, attendee, auth, etc.)
- `views/`: EJS templates for frontend rendering
- `db/`: Database connection and schema
- `public/`: Static assets (CSS, JS, images)

## Dependencies

- express
- ejs
- sqlite3
- express-session
- date-fns

## Author

Developed by Azhagu Jeevanantham for the CM2040 DNW Midterm Coursework (Apr 2025 session).
