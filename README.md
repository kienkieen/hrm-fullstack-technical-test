# HRM Labs — HR Management System

A simple HR management system built with **Node.js + Express** (backend) and **Vanilla JavaScript + HTML/CSS** (frontend) as part of the HRM Labs Junior Fullstack Developer Technical Assessment.

---

## 📸 Screenshots

### Employee Directory — Overview & Add Form
![Employee Directory Overview](assets/screenshot-01-employee-overview.jpg)

### Employee Directory — Full Table
![Employee Table](assets/screenshot-02-employee-table.jpg)

### Delete Confirmation Dialog
![Delete Confirm Modal](assets/screenshot-03-delete-confirm.jpg)

### Leave Requests — Submit Form
![Leave Request Form](assets/screenshot-04-leave-form.jpg)

### Leave Requests — Table with Approve Button
![Leave Request Table](assets/screenshot-05-leave-request.jpg)

---

## 📁 Project Structure

```
hrm-labs/
├── assets/
│   ├── screenshot-01-employee-overview.jpg
│   ├── screenshot-02-employee-table.jpg
│   ├── screenshot-03-delete-confirm.jpg
│   ├── screenshot-04-leave-form.jpg
│   └── screenshot-05-leave-request.jpg
├── backend/
│   ├── server.js        # Express REST API
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── index.html       # Main UI
│   ├── style.css        # Styling
│   └── script.js        # Frontend logic (fetch API)
└── README.md
```

---

## 📦 Dependencies

```json
{
  "express": "^5.2.1",
  "cors":    "^2.8.6"
}
```

> All dependencies are declared in `backend/package.json` and installed via `npm install`.

---

## 🚀 How to Run

### Backend

> **Requires:** Node.js v18+

```bash
# 1. Navigate to backend folder
cd backend

# 2. Install dependencies
npm install

# 3. Start the server
npm start
```

The API will be running at: `http://localhost:3000`

### Frontend

No build step needed — open directly in your browser:

```bash
# Option 1: Open file directly
open frontend/index.html

# Option 2: Or just double-click index.html in your file explorer
```

> ⚠️ Make sure the backend server is running before opening the frontend.

---

## 📡 API Reference

### Base URL
```
http://localhost:3000
```

---

### Employees

#### `GET /employees`
Returns the list of all employees.

**Response `200`**
```json
[
  { "id": 1, "name": "Alice Nguyen", "department": "Engineering", "leaveBalance": 14 },
  { "id": 2, "name": "Bob Tran",     "department": "Marketing",   "leaveBalance": 9  }
]
```

---

#### `POST /employees`
Add a new employee.

**Request Body**
```json
{
  "name": "Jane Smith",
  "department": "Engineering",
  "leaveBalance": 14
}
```

**Response `201`**
```json
{
  "id": 14,
  "name": "Jane Smith",
  "department": "Engineering",
  "leaveBalance": 14
}
```

**Response `400`** — missing or invalid fields
```json
{ "error": "Fields name, department, leaveBalance are required." }
```

---

#### `GET /employees/:id`
Get a single employee by ID.

**Response `200`**
```json
{ "id": 1, "name": "Alice Nguyen", "department": "Engineering", "leaveBalance": 14 }
```

**Response `404`**
```json
{ "error": "Employee not found." }
```

---

#### `DELETE /employees/:id`
Delete an employee by ID.

**Response `200`**
```json
{
  "message": "Employee deleted.",
  "employee": { "id": 1, "name": "Alice Nguyen", "department": "Engineering", "leaveBalance": 14 }
}
```

**Response `404`**
```json
{ "error": "Employee not found." }
```

---

### Leave Requests

#### `POST /leave`
Create a new leave request. Automatically deducts 1 day from the employee's `leaveBalance`.

**Request Body**
```json
{
  "employeeId": 1,
  "startDate": "2025-08-01",
  "endDate": "2025-08-05",
  "reason": "Annual vacation"
}
```

**Response `201`**
```json
{
  "id": 1,
  "employeeId": 1,
  "employeeName": "Alice Nguyen",
  "startDate": "2025-08-01",
  "endDate": "2025-08-05",
  "daysRequested": 5,
  "reason": "Annual vacation",
  "status": "pending",
  "createdAt": "2025-07-20T08:00:00.000Z"
}
```

**Response `400`** — insufficient leave balance
```json
{ "error": "Insufficient leave balance. Employee has 0 day(s) remaining." }
```

---

#### `GET /leave`
Returns all leave requests.

**Response `200`**
```json
[
  {
    "id": 1,
    "employeeId": 1,
    "employeeName": "Alice Nguyen",
    "startDate": "2025-08-01",
    "endDate": "2025-08-05",
    "daysRequested": 5,
    "reason": "Annual vacation",
    "status": "pending",
    "createdAt": "2025-07-20T08:00:00.000Z"
  }
]
```

---

#### `PATCH /leave/:id/approve` ⭐ Bonus
Approve a pending leave request.

**Response `200`**
```json
{
  "message": "Leave request approved.",
  "leave": { "...": "full leave object with status: approved" }
}
```

**Response `400`** — already approved
```json
{ "error": "Leave request is already approved." }
```

---

## ✨ Features

### Backend
- RESTful API with Express.js
- In-memory data store (no database required)
- Input validation with descriptive error messages
- Correct HTTP status codes (200, 201, 400, 404)
- Prevents leave submission when `leaveBalance` is 0

### Frontend
- Add / delete employees
- Submit and view leave requests
- Approve pending requests directly from the UI
- Responsive layout with sidebar navigation
- Toast notifications for success / error feedback
- Skeleton loading states
- Confirm dialog before destructive actions
- XSS-safe rendering

---

## 🛠 Tech Stack

| Layer    | Technology                        |
|----------|-----------------------------------|
| Backend  | Node.js v18+, Express.js `^5.2.1` |
| CORS     | cors `^2.8.6`                     |
| Frontend | HTML5, CSS3, Vanilla JS           |
| Icons    | Lucide Icons (CDN)                |
| Fonts    | Plus Jakarta Sans (Google Fonts)  |

---
