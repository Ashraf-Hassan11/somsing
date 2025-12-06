# Sign Language Dictionary

A modern web application for browsing, searching, and learning sign language words and phrases, with media-rich content and user authentication.

---

## Table of Contents

- [Project Summary](#project-summary)
- [Screenshots](#screenshots)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [Database Tables](#database-tables)
- [Installation & Running](#installation--running)
- [Development Workflow](#development-workflow)
- [API Documentation](#api-documentation)
- [Environment Variables](#environment-variables)
- [Media/Assets](#mediaassets)
- [Known Issues / TODOs](#known-issues--todos)
- [Changelog](#changelog)
- [Contributing](#contributing)
- [License](#license)
- [Contact / Credits](#contact--credits)

---

## Project Summary

Sign Language Dictionary is a full-stack web app for learning and exploring sign language. Users can search, browse by category or alphabet, and view both images and videos for each sign. The app features user authentication, profile management, and a modern, responsive UI.

---

## Screenshots

<!-- Add screenshots or GIFs of your app here -->
<!-- Example: -->
<!-- ![Home Page](./.github/images/homepage.png) -->

---

## Features

- User registration, login, and profile management
- JWT authentication
- Browse and search sign language words by category or alphabet
- Media-rich detail views (image/video)
- Responsive, modern UI with loading/error states
- Admin endpoints for user/media management
- LocalStorage caching for categories and words
- Robust image/video fallback logic
- ESLint and code style enforcement

---

## Tech Stack

- **Frontend:** React, Zustand, Axios, Tailwind CSS, Vite
- **Backend:** Node.js, Express, Drizzle ORM
- **Database:** PostgreSQL
- **Other:** Docker, Nginx (for production), ESLint

---

## Folder Structure

```
sign-language-dictionary/
  client/         # React frontend
  server/         # Node/Express backend
  resources/      # Media files (images/videos)
  docker/         # Docker and compose files
  scripts/        # DB and media scripts
  README.md
  .gitignore
```

---

## Database Tables

### users

| Column        | Type      | Constraints                        | Description                |
|---------------|-----------|------------------------------------|----------------------------|
| id            | UUID      | PRIMARY KEY, NOT NULL              | User ID                    |
| full_name     | VARCHAR   | NOT NULL                           | Full name                  |
| email         | VARCHAR   | UNIQUE, NOT NULL                   | Email address              |
| password_hash | VARCHAR   | NOT NULL                           | Hashed password            |
| is_active     | BOOLEAN   | DEFAULT true                       | Account active status       |
| email_verified| BOOLEAN   | DEFAULT false                      | Email verified status       |
| created_at    | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP          | Creation timestamp         |
| updated_at    | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP          | Last update timestamp      |

### media

| Column      | Type      | Constraints                        | Description                |
|-------------|-----------|------------------------------------|----------------------------|
| id          | UUID      | PRIMARY KEY, NOT NULL              | Media ID                   |
| name        | VARCHAR   | NOT NULL                           | Word/sign name             |
| category    | VARCHAR   | NOT NULL                           | Category                   |
| media_type  | VARCHAR   | CHECK ('image' or 'video')         | Media type                 |
| path        | VARCHAR   | NOT NULL                           | File path (relative)       |
| created_at  | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP          | Creation timestamp         |

#### Example: SQL for Table Creation

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  email_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  media_type VARCHAR(10) NOT NULL CHECK (media_type IN ('image', 'video')),
  path VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## Installation & Running

### Prerequisites

- Node.js (v18+ recommended)
- PostgreSQL
- Docker (optional, for containerized setup)

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/sign-language-dictionary.git
cd sign-language-dictionary
```

### 2. Install dependencies

```bash
cd client
npm install
cd ../server
npm install
```

### 3. Set up environment variables

Copy `.env.example` to `.env` in both `client/` and `server/` and fill in the required values.

### 4. Run the database migrations and seed (if needed)

```bash
cd server
npm run migrate
npm run seed
```

### 5. Start the development servers

```bash
# In one terminal
cd server
npm run dev

# In another terminal
cd client
npm run dev
```

### 6. (Optional) Run with Docker

```bash
docker-compose -f docker/docker-compose.yml up --build
```

---

## Development Workflow

- Frontend uses Vite dev server with proxy to backend for `/api` and `/resources`
- Backend serves API and static media files
- Use ESLint for code style checks
- PRs should include relevant documentation and tests

---

## API Documentation

See [`server/API_DOCUMENTATION.md`](server/API_DOCUMENTATION.md) for full API details.

---

## Environment Variables

### Client

- `VITE_API_URL` - Base URL for API requests

### Server

- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret key for JWT token signing
- `PORT` - Server port (default: 8080)
- `FRONTEND_URL` - Frontend URL for password reset links (optional)

---

## Media/Assets

- Place images in `resources/images/`
- Place videos in `resources/videos/`
- Media is served at `/resources/...`

---

## Known Issues / TODOs

- [ ] Add more categories
- [ ] Improve accessibility
- [ ] Add more tests

---

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for release history.

---

## Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.

---

## License

MIT

---

## Contact / Credits

For questions or contributions, contact [Your Name] or open an issue.

---
