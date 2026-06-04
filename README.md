# EMS Frontend — Employee Management System

A production-quality React frontend for the Spring Boot Employee Management API.

## Tech Stack

- **React 18** + **Vite** — fast dev experience
- **Tailwind CSS** — utility-first styling
- **Axios** — HTTP client with interceptors
- **React Router DOM v6** — SPA routing with protected routes
- **React Hook Form** — form validation
- **React Toastify** — toast notifications
- **Lucide React** — icon library

---

## Quick Start

### 1. Prerequisites
- Node.js 18+
- Backend running at `http://localhost:8080`

### 2. Setup
```bash
# Clone / unzip the project
cd ems-frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env if your backend runs on a different port
```

### 3. Run
```bash
npm run dev
# Open http://localhost:5173
```

### 4. Build for production
```bash
npm run build
npm run preview
```

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8080` | Backend base URL |

---

## Demo Credentials

| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `admin123` |
| Viewer | `user` | `user123` |

---

## Features

### Authentication
- JWT login / logout
- Token stored in `localStorage`
- Axios request interceptor attaches `Authorization: Bearer <token>`
- Axios response interceptor handles 401 → redirect to login
- Protected routes (unauthenticated users sent to /login)

### Dashboard
- Total employees, departments, roles stat cards
- Status breakdown (Active, Inactive, On Leave, Terminated)
- Recent employees table

### Employees (Full CRUD)
- Paginated table with all employee fields
- Search by name (debounced)
- Filter by Department, Role, or Status
- Create / Edit employee with full validation matching backend rules
- Delete with confirmation dialog
- Inline status update dropdown (Admin only)
- Employee detail modal

### Departments (Full CRUD)
- List all departments with employee count
- Search departments
- Create / Edit / Delete with validation

### Roles (Full CRUD)
- List all roles with employee count
- Search roles
- Create / Edit / Delete with validation

### Role-Based Access
- `ROLE_ADMIN`: Full CRUD
- `ROLE_USER`: Read-only (no create/edit/delete buttons shown)

---

## Project Structure

```
src/
├── api/
│   ├── axiosInstance.js      # Centralised Axios + interceptors
│   ├── authService.js        # Auth API calls
│   ├── employeeService.js    # Employee API calls
│   ├── departmentService.js  # Department API calls
│   └── roleService.js        # Role API calls
├── components/
│   ├── ui/                   # Reusable: Modal, ConfirmDialog, Pagination, etc.
│   ├── employee/             # EmployeeForm, EmployeeDetailModal
│   └── dashboard/            # StatCard
├── context/
│   └── AuthContext.jsx       # JWT auth state + login/logout
├── layouts/
│   └── DashboardLayout.jsx   # Sidebar + Navbar shell
├── pages/
│   ├── LoginPage.jsx
│   ├── DashboardPage.jsx
│   ├── EmployeesPage.jsx
│   ├── DepartmentsPage.jsx
│   └── RolesPage.jsx
├── routes/
│   └── ProtectedRoute.jsx
└── utils/
    ├── errorHandler.js       # Extracts backend validation messages
    └── formatters.js         # Currency, date, status formatters
```

---

## API Endpoints Used

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/login` | Login |
| POST | `/api/v1/auth/logout` | Logout |
| GET | `/api/v1/employees` | List employees (paginated) |
| POST | `/api/v1/employees` | Create employee |
| PUT | `/api/v1/employees/{id}` | Update employee |
| DELETE | `/api/v1/employees/{id}` | Soft-delete employee |
| PATCH | `/api/v1/employees/{id}/status` | Update status |
| GET | `/api/v1/employees/search?name=` | Search by name |
| GET | `/api/v1/employees/department/{id}` | Filter by dept |
| GET | `/api/v1/employees/role/{id}` | Filter by role |
| GET | `/api/v1/employees/status/{status}` | Filter by status |
| GET | `/api/v1/departments` | List all departments |
| POST | `/api/v1/departments` | Create department |
| PUT | `/api/v1/departments/{id}` | Update department |
| DELETE | `/api/v1/departments/{id}` | Delete department |
| GET | `/api/v1/departments/search?name=` | Search departments |
| GET | `/api/v1/roles` | List all roles |
| POST | `/api/v1/roles` | Create role |
| PUT | `/api/v1/roles/{id}` | Update role |
| DELETE | `/api/v1/roles/{id}` | Delete role |
| GET | `/api/v1/roles/search?name=` | Search roles |
