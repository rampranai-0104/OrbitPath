# OrbitPath Coordinator & Shared API Documentation

## Base URL
`http://localhost:6677/api`

## Authentication
Protected routes require a Bearer token in the `Authorization` header:
`Authorization: Bearer <JWT_TOKEN>`

Roles: `coordinator`, `student`

---

## Endpoint Reference

### Auth & Password Setup (Shared)
- **POST** `/auth/login`: Login user (Coordinator or Student). Pending unactivated students are rejected until their password is set.
- **POST** `/auth/set-password`: Student sets password using the secure email activation token (`{ token, newPassword }`). Activates the account and invalidates the token.
- **POST** `/auth/activate`: Alias for `/auth/set-password`.
- **GET** `/auth/me`: Get current authenticated user profile (populated according to role).
- **POST** `/auth/logout`: Clear auth token / cookie.

### Coordinator Bulk Student Onboarding (Coordinator Only)
- **POST** `/coordinators/import/students` (or `/import/students`):
  - **Auth**: Coordinator JWT required (`authMiddleware` + `authorizeRoles('coordinator')`).
  - **Content-Type**: `multipart/form-data`
  - **Field**: `file` (`.csv`, `.xlsx`, `.xls` up to 10MB).
  - **Workflow**:
    - Validates file format, non-empty rows, and required fields (`rollNo`, `name`/`firstName`, `email`).
    - Checks in-file duplicates and existing MongoDB Atlas records for email and roll number.
    - Creates `User` (`role: 'student'`, `accountStatus: 'pending'`, `isActive: false`, secure SHA-256 hashed activation token, 24h expiry).
    - Creates `Student` linked to User via `user` and `userId`, assigned to coordinator and learning center.
    - Automatic rollback: if Student creation fails, User is rolled back so no orphan accounts exist.
    - Dispatches password setup email with frontend reset link (`${FRONTEND_URL}/set-password?token=${rawToken}`).
  - **Response**:
    ```json
    {
      "success": true,
      "summary": {
        "total": 50,
        "created": 46,
        "skipped": 4,
        "emailsSent": 46,
        "emailFailures": 0
      },
      "errors": [
        {
          "row": 12,
          "email": "existing@example.com",
          "rollNo": "STU1001",
          "reason": "Email already exists"
        }
      ]
    }
    ```

### Coordinator Management
- **GET** `/coordinator/profile`: Get profile and assigned students
- **GET** `/coordinator/students`: List assigned students (supports query filtering: `riskLevel`, `grade`, `section`, `minAttendance`, `maxAttendance`, `minMarks`, `maxMarks`, `search`, `sortBy`)
- **GET** `/coordinator/students/:id`: Get detailed info for a single student

### Dashboard
- **GET** `/dashboard/stats`: Retrieve aggregate metrics (risk counts, pending followups, recent interactions)

### Interactions
- **GET** `/interactions`: List logged interactions (optional `?studentId=...`)
- **POST** `/interactions`: Create interaction log
- **PUT** `/interactions/:id`: Update interaction log
- **DELETE** `/interactions/:id`: Remove interaction log

### Support Plans & Action Items
- **GET** `/support-plans`: List support plans
- **POST** `/support-plans`: Create support plan
- **PUT** `/support-plans/:id`: Update support plan status
- **GET** `/action-items`: List action items
- **POST** `/action-items`: Create action item
- **PUT** `/action-items/:id`: Update action item

### Follow-Ups
- **GET** `/followups`: List scheduled follow-ups
- **POST** `/followups`: Schedule follow-up
- **PUT** `/followups/:id`: Update follow-up status

### Alerts & Notifications
- **GET** `/alerts`: Fetch active risk alerts
- **PUT** `/alerts/:id/read`: Mark alert read
- **GET** `/notifications`: Fetch coordinator notifications
- **PUT** `/notifications/:id/read`: Mark notification read

### Performance & Analytics
- **GET** `/performance/student/:studentId`: Fetch student performance breakdown
- **GET** `/performance/center/:centerId`: Fetch learning center overview stats (Public)

### Opportunities & Scholarships
- **GET** `/opportunities`: Public catalog of scholarships / opportunities
- **POST** `/opportunities`: Create new opportunity (Coordinator only)
