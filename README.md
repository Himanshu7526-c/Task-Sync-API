# Task Management & Sync API

A **Node.js + Express + MongoDB** backend for managing tasks with offline/online sync support, batch processing, and conflict resolution.

---

## Table of Contents

1. [Features](#features)  
2. [Tech Stack](#tech-stack)  
3. [Getting Started](#getting-started)  
4. [API Endpoints](#api-endpoints)  
5. [Sync & Batch Operations](#sync--batch-operations)  
6. [Health Check](#health-check)  
7. [Error Responses](#error-responses)  
8. [Project Structure](#project-structure)

---

## Features

- CRUD operations for tasks (Create, Read, Update, Delete)  
- Soft delete using `is_deleted` flag  
- Offline sync with **last-write-wins** conflict resolution  
- Batch sync for multiple tasks  
- Sync queue tracking pending operations  
- Detailed error responses with timestamps and request paths  

---

## Tech Stack

- Node.js  
- Express.js  
- MongoDB / Mongoose  
- UUID for task IDs  
- dotenv for environment variables  
- morgan for request logging  

---

## Getting Started

1. Clone the repository:

```bash
git clone <repo-url>
cd project
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file:

```
MONGO_URI=mongodb://localhost:27017/taskdb
PORT=3000
```

4. Run the server:

```bash
npm start
```

---

## API Endpoints

**Base URL:** `http://localhost:3000/api`

### Task Management

#### Get All Tasks
```http
GET /tasks
```
**Response (200):**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Complete project documentation",
    "description": "Write comprehensive docs for the new API",
    "completed": false,
    "created_at": "2024-01-10T10:00:00Z",
    "updated_at": "2024-01-10T10:00:00Z",
    "is_deleted": false,
    "sync_status": "synced",
    "server_id": "srv_123456",
    "last_synced_at": "2024-01-10T10:05:00Z"
  }
]
```

#### Get Single Task
```http
GET /tasks/:id
```
**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Complete project documentation",
  "description": "Write comprehensive docs for the new API",
  "completed": false,
  "created_at": "2024-01-10T10:00:00Z",
  "updated_at": "2024-01-10T10:00:00Z",
  "is_deleted": false,
  "sync_status": "synced",
  "server_id": "srv_123456",
  "last_synced_at": "2024-01-10T10:05:00Z"
}
```

**Error Response (404):**
```json
{
  "error": "Task not found",
  "timestamp": "2024-01-10T10:00:00Z",
  "path": "/api/tasks/invalid-id"
}
```

#### Create Task
```http
POST /tasks
```
**Request Body:**
```json
{
  "title": "New task",
  "description": "Task description (optional)"
}
```
**Response (201):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "New task",
  "description": "Task description",
  "completed": false,
  "created_at": "2024-01-10T10:00:00Z",
  "updated_at": "2024-01-10T10:00:00Z",
  "is_deleted": false,
  "sync_status": "pending",
  "server_id": null,
  "last_synced_at": null
}
```

#### Update Task
```http
PUT /tasks/:id
```
**Request Body:**
```json
{
  "title": "Updated title",
  "description": "Updated description",
  "completed": true
}
```
**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Updated title",
  "description": "Updated description",
  "completed": true,
  "created_at": "2024-01-10T10:00:00Z",
  "updated_at": "2024-01-10T11:00:00Z",
  "is_deleted": false,
  "sync_status": "pending",
  "server_id": "srv_123456",
  "last_synced_at": "2024-01-10T10:05:00Z"
}
```

#### Delete Task
```http
DELETE /tasks/:id
```
**Response (204):** No content

---

## Sync & Batch Operations

#### Trigger Sync
```http
POST /sync
```
**Response:**
```json
{
  "success": true,
  "synced_items": 5,
  "failed_items": 1,
  "errors": [
    {
      "task_id": "550e8400-e29b-41d4-a716-446655440000",
      "operation": "update",
      "error": "Conflict resolved using last-write-wins",
      "timestamp": "2024-01-10T10:00:00Z"
    }
  ]
}
```

#### Check Sync Status
```http
GET /status
```
**Response:**
```json
{
  "pending_sync_count": 3,
  "last_sync_timestamp": "2024-01-10T10:00:00Z",
  "is_online": true,
  "sync_queue_size": 3
}
```

#### Batch Sync
```http
POST /batch
```
**Request Body:**
```json
{
  "items": [
    {
      "id": "queue-item-1",
      "task_id": "550e8400-e29b-41d4-a716-446655440000",
      "operation": "create",
      "data": { "title": "New task", "description": "Description" },
      "created_at": "2024-01-10T10:00:00Z",
      "retry_count": 0
    }
  ],
  "client_timestamp": "2024-01-10T10:00:00Z"
}
```
**Response:**
```json
{
  "processed_items": [
    {
      "client_id": "550e8400-e29b-41d4-a716-446655440000",
      "server_id": "srv_123456",
      "status": "success",
      "resolved_data": {
        "id": "srv_123456",
        "title": "New task",
        "description": "Description",
        "completed": false,
        "created_at": "2024-01-10T10:00:00Z",
        "updated_at": "2024-01-10T10:00:00Z"
      }
    }
  ]
}
```

---

## Health Check

```http
GET /health
```
**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-10T10:00:00Z"
}
```

---

## Error Responses

All endpoints may return:

```json
{
  "error": "Error message",
  "timestamp": "2024-01-10T10:00:00Z",
  "path": "/api/endpoint"
}
```

**Common HTTP Status Codes:**

| Code | Meaning |
|------|---------|
| 200  | Success |
| 201  | Created |
| 204  | No Content (successful delete) |
| 400  | Bad Request (validation error) |
| 404  | Not Found |
| 500  | Internal Server Error |
| 503  | Service Unavailable (when offline) |

---

## Project Structure

```
project/
│
├─ controllers/
│   ├─ taskController.js
│   └─ batchController.js
│
├─ models/
│   ├─ Task.js
│   └─ SyncQueue.js
│
├─ routes/
│   ├─ taskRoutes.js
│   ├─ syncRoutes.js
│   └─ batchRoutes.js
│
├─ middleware/
│   └─ errorHandler.js
│
├─ config/
│   └─ db.js
│
├─ seed/
│   └─ seeder.js
│
├─ .env
├─ app.js
└─ package.json
git status
