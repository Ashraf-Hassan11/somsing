# Sign Language Dictionary API Documentation

## Overview

This API provides comprehensive user management and media file management for the Sign Language Dictionary application.

## Base URL

```
http://localhost:8080/api
```

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Frontend Proxy (Development)

During development, the frontend (Vite) proxies `/api` and `/resources` requests to the backend server to avoid CORS issues.

## Static Media Files

Media files (images and videos) are served statically from the backend at:

- `/resources/images/{slug}.jpg` or `.png`
- `/resources/videos/{slug}.mp4`

If a file is not found, the frontend will display a placeholder.

## User Management API

### 1. Register User

**POST** `/api/users/register`

Register a new user account.

**Request Body:**
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Response (201):**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "b1a2c3d4-e5f6-7890-1234-56789abcdef0",
    "fullName": "John Doe",
    "email": "john@example.com",
    "isActive": true,
    "emailVerified": false,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 2. Login User

**POST** `/api/users/login`

Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "user": {
    "id": "b1a2c3d4-e5f6-7890-1234-56789abcdef0",
    "fullName": "John Doe",
    "email": "john@example.com",
    "isActive": true,
    "emailVerified": false,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 3. Get Current User Profile

**GET** `/api/users/profile`

Get the current user's profile information.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response (200):**
```json
{
  "user": {
    "id": "b1a2c3d4-e5f6-7890-1234-56789abcdef0",
    "fullName": "John Doe",
    "email": "john@example.com",
    "isActive": true,
    "emailVerified": false,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 4. Update User Profile

**PUT** `/api/users/profile`

Update the current user's profile information.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Request Body:**
```json
{
  "fullName": "John Smith",
  "email": "johnsmith@example.com"
}
```

**Response (200):**
```json
{
  "message": "Profile updated successfully",
  "user": {
    "id": "b1a2c3d4-e5f6-7890-1234-56789abcdef0",
    "fullName": "John Smith",
    "email": "johnsmith@example.com",
    "isActive": true,
    "emailVerified": false,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 5. Change Password

**PUT** `/api/users/change-password`

Change the current user's password.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Request Body:**
```json
{
  "currentPassword": "SecurePass123",
  "newPassword": "NewSecurePass456"
}
```

**Response (200):**
```json
{
  "message": "Password changed successfully"
}
```

### 6. Forgot Password

**POST** `/api/users/forgot-password`

Request a password reset email.

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

**Response (200):**
```json
{
  "message": "If an account with that email exists, a password reset link has been sent"
}
```

### 7. Reset Password

**POST** `/api/users/reset-password`

Reset password using the token from forgot password email.

**Request Body:**
```json
{
  "email": "john@example.com",
  "token": "reset-token-from-email",
  "newPassword": "NewSecurePass456"
}
```

**Response (200):**
```json
{
  "message": "Password reset successfully"
}
```

### 8. Get All Users (Admin)

**GET** `/api/users`

Get all users with pagination and search (admin only).

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `search` (optional): Search term for name or email

**Response (200):**
```json
{
  "data": [
    {
      "id": "b1a2c3d4-e5f6-7890-1234-56789abcdef0",
      "fullName": "John Doe",
      "email": "john@example.com",
      "isActive": true,
      "emailVerified": false,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNext": false,
    "hasPrev": false
  }
}
```

### 9. Get User by ID (Admin)

**GET** `/api/users/:id`

Get a specific user by ID (admin only).

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response (200):**
```json
{
  "user": {
    "id": "b1a2c3d4-e5f6-7890-1234-56789abcdef0",
    "fullName": "John Doe",
    "email": "john@example.com",
    "isActive": true,
    "emailVerified": false,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 10. Delete User (Admin)

**DELETE** `/api/users/:id`

Delete a user (admin only).

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response (200):**
```json
{
  "message": "User deleted successfully"
}
```

### 11. Get All Categories

**GET** `/api/categories`

Get all unique categories with a count of unique word/sign names in each.

**Response (200):**
```json
[
  {
    "name": "alphabet",
    "count": 26
  },
  {
    "name": "numbers",
    "count": 10
  }
]
```

## Media Management API

### 1. Get All Media Files

**GET** `/api/media`

Get all media files with pagination, filtering, and sorting.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20)
- `category` (optional): Filter by category
- `mediaType` (optional): Filter by media type (image/video)
- `search` (optional): Search term
- `sortBy` (optional): Sort field (name, category, mediaType, createdAt)
- `sortOrder` (optional): Sort order (asc, desc)

**Response (200):**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Alphabet A",
      "category": "alphabet",
      "mediaType": "video",
      "path": "resources/videos/alphabet-a.mp4",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1,
    "hasNext": false,
    "hasPrev": false
  }
}
```

### 2. Get Media Statistics

**GET** `/api/media/stats`

Get media file statistics.

**Response (200):**
```json
{
  "total": 100,
  "byType": {
    "video": 60,
    "image": 40
  },
  "byCategory": {
    "alphabet": 26,
    "numbers": 10,
    "common_phrases": 64
  }
}
```

### 3. Get Media by Category

**GET** `/api/media/category/:category`

Get media files by specific category.

**Response (200):**
```json
[
  {
    "id": 1,
    "name": "Alphabet A",
    "category": "alphabet",
    "mediaType": "video",
    "path": "resources/videos/alphabet-a.mp4",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

### 4. Get Media by ID

**GET** `/api/media/:id`

Get a specific media file by ID.

**Response (200):**
```json
{
  "id": 1,
  "name": "Alphabet A",
  "category": "alphabet",
  "mediaType": "video",
  "path": "resources/videos/alphabet-a.mp4",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### 5. Create Media File

**POST** `/api/media`

Create a new media file record.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Request Body:**
```json
{
  "name": "Alphabet A",
  "category": "alphabet",
  "mediaType": "video",
  "path": "resources/videos/alphabet-a.mp4"
}
```

**Response (201):**
```json
{
  "id": 1,
  "name": "Alphabet A",
  "category": "alphabet",
  "mediaType": "video",
  "path": "resources/videos/alphabet-a.mp4",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### 6. Update Media File

**PUT** `/api/media/:id`

Update a media file record.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Request Body:**
```json
{
  "name": "Updated Alphabet A",
  "category": "alphabet",
  "mediaType": "video",
  "path": "resources/videos/updated-alphabet-a.mp4"
}
```

**Response (200):**
```json
{
  "id": 1,
  "name": "Updated Alphabet A",
  "category": "alphabet",
  "mediaType": "video",
  "path": "resources/videos/updated-alphabet-a.mp4",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### 7. Delete Media File

**DELETE** `/api/media/:id`

Delete a media file record.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response (204):**
No content

## Error Responses

All endpoints return consistent error responses:

```json
{
  "error": "Error type",
  "message": "Detailed error message"
}
```

Common HTTP status codes:
- `200`: Success
- `201`: Created
- `204`: No Content
- `400`: Bad Request (validation errors)
- `401`: Unauthorized (authentication required)
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found
- `500`: Internal Server Error

## Validation Rules

### User Registration/Login
- **fullName**: 2-255 characters, letters and spaces only
- **email**: Valid email format, max 255 characters
- **password**: 8-255 characters, must contain lowercase, uppercase, and number

### Media Files
- **name**: 1-255 characters, alphanumeric, spaces, hyphens, underscores, dots
- **category**: 1-100 characters, alphanumeric, spaces, hyphens, underscores
- **mediaType**: Must be "image" or "video"
- **path**: Must start with "resources/" and contain valid characters

## Environment Variables

Required environment variables:
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret key for JWT token signing
- `PORT`: Server port (default: 8080)
- `FRONTEND_URL`: Frontend URL for password reset links (optional) 