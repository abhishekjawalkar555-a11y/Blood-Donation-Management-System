# Blood Donation Management System

A full-stack MERN application for managing blood donors, recipients, blood banks, blood requests, donations, and blood stock. The system includes role-based dashboards for administrators, donors, and recipients.

## Features

- Role-based authentication for admins, donors, and recipients
- Donor registration and profile management
- Recipient registration and profile management
- Blood bank directory management
- Blood stock tracking by blood group
- Blood request creation and status management
- Donation record management
- Protected API routes and role authorization
- Responsive React interface

## Technology Stack

**Frontend**

- React
- Vite
- React Router
- Axios

**Backend**

- Node.js
- Express
- MongoDB
- Mongoose
- JSON Web Tokens
- bcrypt

## Project Structure

```text
.
|-- client/                 # React frontend
|   |-- src/
|   |   |-- app/            # API and route configuration
|   |   |-- components/     # Shared UI components
|   |   |-- dasboards/      # Role-specific dashboards
|   |   |-- pages/          # Public application pages
|   |   `-- assets/
|   `-- package.json
`-- server/                 # Express API
    |-- src/
    |   |-- config/         # Database configuration
    |   |-- middleware/     # Authentication and validation middleware
    |   `-- modules/        # Feature modules and routes
    |-- app.js
    |-- server.js
    `-- package.json
```

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB local instance or MongoDB Atlas

## Environment Configuration

Copy the example environment files before running the application:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

For Windows Command Prompt, copy the files manually or use `copy` instead of `cp`.

Configure `server/.env` with your own values:

```env
PORT=3000
MONGO_URL=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=1d
```

Configure `client/.env` when a custom API URL is required:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

Keep real environment files and secrets out of source control. The repository ignores `.env` files while allowing `.env.example` templates.

## Installation

Install backend dependencies:

```bash
cd server
npm install
```

Install frontend dependencies in a separate terminal:

```bash
cd client
npm install
```

## Running the Application

Start the backend:

```bash
cd server
npm run dev
```

The API will run at `http://localhost:3000` by default when `PORT=3000`.

Start the frontend in another terminal:

```bash
cd client
npm run dev
```

Open the local URL displayed by Vite, usually `http://localhost:5173`.

## API Overview

The API is available below the `/api` prefix:

| Area | Base route |
| --- | --- |
| Authentication | `/api/auth` |
| Admins | `/api/admins` |
| Donors | `/api/donors` |
| Recipients | `/api/recipients` |
| Blood banks | `/api/blood-banks` |
| Blood requests | `/api/blood-requests` |
| Blood stock | `/api/blood-stock` |
| Donations | `/api/donations` |

A health check is available at `GET /`.

## Available Scripts

### Frontend

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

### Backend

```bash
npm run dev
```

## Security Notes

- Never commit database credentials or JWT secrets.
- Use a strong, randomly generated `JWT_SECRET` in production.
- Rotate secrets if they are accidentally exposed.
- Use HTTPS and appropriate database network restrictions in deployed environments.

## Contributing

Contributions are welcome. Before submitting a change:

1. Create a focused branch.
2. Keep changes limited to one feature or fix.
3. Run the frontend lint and build commands.
4. Verify the affected API routes manually or with automated tests.

## License

License information has not yet been specified for this project.
