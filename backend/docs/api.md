# OrbitPath Coordinator API Documentation

## Base URL
`http://localhost:6677/api`

## Authentication
Protected routes require a Bearer token in the `Authorization` header:
`Authorization: Bearer <JWT_TOKEN>`

---

## Endpoint Reference

### Auth
- **POST** `/auth/login`: Login coordinator user
- **GET** `/auth/me`: Get current coordinator profile
- **POST** `/auth/logout`: Clear auth token

### Coordinator
- **GET** `/coordinator/profile`: Get profile and assigned students
- **GET** `/coordinator/students`: List assigned students
- **GET** `/coordinator/students/:id`: Get detailed info for a single student

### Bulk Import (Multer)
- **POST** `/import/students`: Upload CSV or Excel file (`file` field) to register students in bulk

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
- **GET** `/performance/center/:centerId`: Fetch learning center overview stats

### Opportunities
- **GET** `/opportunities`: List created scholarships / opportunities
- **POST** `/opportunities`: Create new opportunity
