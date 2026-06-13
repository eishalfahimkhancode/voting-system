# Karachi Voting System - Backend API

This is the backend API for the Karachi Voting System, built with Node.js, Express, and MongoDB.

## Features

- **Authentication & Authorization**: Secure JWT-based authentication for voters and administrators.
- **Role-Based Access Control**: Differentiates between normal users (voters) and admins.
- **Candidate Management**: Admins can manage candidates (with image upload support via `multer`).
- **Voting Logic**: Secure vote casting mechanism.
- **Metrics & Monitoring**: Integrated Prometheus metrics via `/metrics` endpoint.
- **CORS Support**: Configured to work seamlessly with frontend development servers (Vite).

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (via Mongoose)
- **Authentication**: JWT & bcryptjs
- **File Uploads**: Multer
- **Metrics**: prom-client

## Project Structure

```
backend-web-project/
├── config/         # Database and other configuration files
├── controllers/    # Route controllers (business logic)
├── middleware/     # Express middlewares (auth, error handling, etc.)
├── models/         # Mongoose schemas/models
├── routes/         # Express route definitions
├── uploads/        # Directory for uploaded static files
├── utils/          # Utility functions and helpers
├── .env            # Environment variables
├── Dockerfile      # Docker configuration for containerization
└── server.js       # Main application entry point
```

## API Routes Overview

- **Auth**: `/api/auth` - Login, register, profile
- **Users**: `/api/users` - User management
- **Candidates**: `/api/candidates` - Candidate listings and details
- **Votes**: `/api/votes` - Vote casting and tallying
- **Admin**: `/api/admin` - Administrative actions
- **Health**: `/api/health` - API health check
- **Metrics**: `/metrics` - Prometheus metrics

## Getting Started

### Prerequisites

- Node.js
- MongoDB instance running

### Installation

1. Clone the repository and navigate to the backend directory:
   ```bash
   cd backend-web-project
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Copy `.env.example` to `.env` and update the values according to your environment.
   ```bash
   cp .env.example .env
   ```
   *Make sure to provide your MongoDB URI and a secure JWT secret.*

### Running the Server

**Development Mode (with Nodemon):**
```bash
npm run dev
```

**Production Mode:**
```bash
npm start
```

The server will typically run on `http://localhost:5002` (or the port specified in your `.env` file).

## Docker

You can also run the backend using Docker:

```bash
docker build -t karachi-voting-backend .
docker run -p 5002:5002 --env-file .env karachi-voting-backend
```
