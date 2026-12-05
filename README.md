# Academic ERP — Use Case 2.4: Course TA Registration

A full-stack **Academic ERP** module implementing **Use Case 2.4: Course TA Registration** with **Google OAuth 2.0 authentication**, **Role-Based Access Control (RBAC)** (`ADMIN` and `FACULTY`), structured exception handling (no unexpected `500` errors), and a responsive React UI.

---

## 1. Tech Stack & Architecture

- **Backend:** Java 17, Spring Boot 3.4.3 (Spring Web, Spring Data JPA, Spring Security, OAuth2 Client, JJWT, Bean Validation)
  - Layered architecture: `Controller -> Service -> Repository -> Entity/DTO` + `GlobalExceptionHandler` (`@RestControllerAdvice`)
- **Frontend:** React 18, Vite 6, Tailwind CSS 3, Axios, React Router 6, Lucide Icons
- **Database:** MySQL 8.x (`academic_erp`)

### Project Structure
```text
ESD_project/
├── database/
│   ├── create_tables.sql        # Tables, primary keys, and column constraints
│   ├── alter_tables.sql         # Foreign keys and unique constraints
│   └── insert_data.sql          # Seed data (3 depts, 4 faculty, 6 courses, 10 students, 3 TAs)
├── backend/
│   ├── .env.example             # Backend environment template
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/academicerp/ta/
│       │   ├── config/          # SecurityConfig, AppProperties
│       │   ├── controller/      # AuthController, FacultyTaController, AdminController
│       │   ├── dto/             # Request/Response records & ApiErrorResponse
│       │   ├── entity/          # Department, Employee, Course, FacultyCourse, Student, CourseTa
│       │   ├── exception/       # GlobalExceptionHandler & custom HTTP exceptions
│       │   ├── repository/      # Spring Data JPA repositories
│       │   ├── security/        # JwtService, JwtAuthenticationFilter, OAuth2 handlers
│       │   └── service/         # AuthService, FacultyTaService, AdminService
│       ├── main/resources/
│       │   └── application.properties
│       └── test/                # End-to-end MockMvc + H2 integration tests
├── frontend/
│   ├── .env.example             # Frontend environment template
│   ├── package.json
│   └── src/
│       ├── api/client.js        # Axios instance + Bearer JWT + 401/error handling
│       ├── components/          # Navbar, ProtectedRoute, StudentSearchSelect
│       ├── context/             # AuthContext, ToastContext
│       └── pages/               # LoginPage, OAuthCallbackPage, FacultyDashboard, AdminDashboard
└── README.md
```

---

## 2. Database Setup (MySQL)

Run the three SQL scripts **in exact order**:

```bash
mysql -u root -p < database/create_tables.sql
mysql -u root -p < database/alter_tables.sql
mysql -u root -p < database/insert_data.sql
```

> **Important for Google OAuth Faculty Login:**  
> Before testing Faculty login with your real Gmail account, update one row in `employees` (or insert your own) so its `email` matches your Faculty Google account:
> ```sql
> USE academic_erp;
> UPDATE employees SET email = 'your.faculty.email@gmail.com' WHERE employee_id = 1;
> ```
> Use a **different** Google email for `ADMIN_EMAIL` in `backend/.env` so you can demonstrate both roles cleanly.

---

## 3. Google OAuth 2.0 Setup

1. Open [Google Cloud Console](https://console.cloud.google.com/) -> **APIs & Services** -> **Credentials**.
2. Create an **OAuth 2.0 Client ID** (Application type: **Web application**).
3. Add **Authorized JavaScript origins**:
   - `http://localhost:5173`
   - `http://localhost:8080`
4. Add **Authorized redirect URI**:
   - `http://localhost:8080/login/oauth2/code/google`
5. Copy the generated **Client ID** and **Client Secret**.

---

## 4. Backend Configuration & Startup

1. Create `backend/.env` from the template:
   ```bash
   cd backend
   cp .env.example .env
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env`)*
2. Edit `backend/.env` with your MySQL credentials, Google OAuth credentials, and Admin email:
   ```properties
   MYSQL_HOST=localhost
   MYSQL_PORT=3306
   MYSQL_DATABASE=academic_erp
   MYSQL_USERNAME=root
   MYSQL_PASSWORD=your_mysql_password

   GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your-google-client-secret

   ADMIN_EMAIL=your.admin.email@gmail.com
   JWT_SECRET=AcademicErpCourseTaRegistrationSuperSecretKey2026ChangeInProd!
   JWT_EXPIRATION_MS=86400000
   FRONTEND_URL=http://localhost:5173
   ```
3. Run the automated integration test suite (uses in-memory H2 in MySQL mode):
   ```bash
   mvn test
   ```
4. Start the Spring Boot backend on `http://localhost:8080`:
   ```bash
   mvn spring-boot:run
   ```

---

## 5. Frontend Configuration & Startup

1. Create `frontend/.env` (optional if using default `http://localhost:8080`):
   ```bash
   cd frontend
   cp .env.example .env
   ```
2. Install dependencies and start the Vite dev server on `http://localhost:5173`:
   ```bash
   npm install
   npm run dev
   ```
3. Open `http://localhost:5173` in your browser.

---

## 6. API Endpoints & Authorization

| Endpoint | Method | Role | Description |
| --- | --- | --- | --- |
| `/api/auth/status` | `GET` | Public | Checks whether Google OAuth credentials are configured |
| `/api/auth/me` | `GET` | `ADMIN`, `FACULTY` | Returns authenticated user profile & role |
| `/api/auth/logout` | `POST` | `ADMIN`, `FACULTY` | Stateless logout confirmation |
| `/api/faculty/courses` | `GET` | `FACULTY` | Returns only courses taught by the logged-in faculty |
| `/api/faculty/students?q=` | `GET` | `FACULTY` | Searches students by roll number, name, or email |
| `/api/faculty/tas?courseId=` | `GET` | `FACULTY` | Lists TAs for faculty's courses (optional `courseId` filter) |
| `/api/faculty/tas` | `POST` | `FACULTY` | Registers & allocates a student as TA for faculty's course |
| `/api/faculty/tas/{id}` | `DELETE` | `FACULTY` | Removes/unassigns a TA from faculty's course |
| `/api/admin/courses` | `GET` | `ADMIN` | Lists all courses |
| `/api/admin/faculty` | `GET` | `ADMIN` | Lists all faculty members with departments |
| `/api/admin/students?q=` | `GET` | `ADMIN` | Lists/searches all students |
| `/api/admin/faculty-courses` | `GET` | `ADMIN` | Lists all faculty-course mappings |
| `/api/admin/faculty-courses` | `POST` | `ADMIN` | Assigns a course to a faculty member |
| `/api/admin/faculty-courses/{id}` | `DELETE` | `ADMIN` | Unassigns a faculty-course mapping |
| `/api/admin/tas?courseId=` | `GET` | `ADMIN` | Lists all TA allocations across the university |
| `/api/admin/tas/{id}` | `DELETE` | `ADMIN` | Removes any TA allocation |

---

## 7. Demo & Verification Checklist

### Happy Path — Faculty (Normal User)
1. Click **Continue with Google** and sign in with the email registered in `employees` (e.g. `employee_id = 1`, Prof. Anand Sharma).
2. Verify the **Faculty TA Management** dashboard loads and shows **only** the courses assigned to Prof. Anand Sharma (`CS513`, `CS511`).
3. In **Register & Allocate TA**:
   - Choose `CS513 — Enterprise Software Development` from the **Course** dropdown.
   - Open the **Student** searchable dropdown, type `MT2025003` or `Rohan`, and select **Rohan Deshmukh**.
   - Click **Register & Allocate TA** -> Toast & table update immediately (`201 Created`).
4. Use the table's course filter dropdown (`CS513`) to filter TAs by course.
5. Click **Unassign** -> **Confirm** on a TA row to remove the allocation (`200 OK`).

### Happy Path — Admin Role
1. Click **Sign Out**, then click **Continue with Google** and select the separate `ADMIN_EMAIL` Google account.
2. Verify the **University Admin Dashboard** opens with all 4 tabs: **Faculty-Course Mappings**, **All TA Allocations**, **All Courses**, and **All Students**.
3. Assign a course to a faculty member in **Faculty-Course Mappings** (`201 Created`), then unassign it (`200 OK`).

### Exception Flows (Zero 500 Errors)
1. **409 Conflict (Duplicate TA Allocation):** While logged in as Faculty, select `CS513` and `Aarav Patel` (already seeded as TA for `CS513`) and submit -> UI displays an inline alert and toast with `HTTP 409` and `"Student Aarav Patel (MT2025001) is already registered as a TA for CS513 - Enterprise Software Development."`.
2. **403 Forbidden (Unregistered Google Email):** Sign in with a Google account that is neither `ADMIN_EMAIL` nor in `employees` -> Redirects to an Access Denied card showing `HTTP 403 · Forbidden`.
3. **403 Forbidden (Cross-Faculty Course or Admin Endpoint):**
   - Call `POST /api/faculty/tas` with another faculty's `courseId` (e.g., `courseId: 3` taught by Dr. Meera Nair) -> `403 Forbidden`.
   - Call `GET /api/admin/courses` with a Faculty JWT (or visit `/admin` in browser as Faculty) -> `403 Forbidden`.
4. **404 Not Found:** Call `POST /api/faculty/tas` with `courseId: 9999` or `studentId: 9999`, or `DELETE /api/faculty/tas/9999` -> `404 Not Found`.
5. **400 Bad Request:** Call `POST /api/faculty/tas` with `{}` or malformed JSON -> `400 Bad Request`.
6. **401 Unauthorized:** Call any `/api/**` endpoint without a Bearer token or with an expired/tampered JWT -> `401 Unauthorized` (and frontend clears session and redirects to `/login`).
