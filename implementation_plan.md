# Secure JWT Login & Routing — Full-Stack Implementation Plan

Build a complete authentication system: **Spring Boot** backend with JWT + Spring Security, and a **React** frontend with protected routing and role-based UI.

## Project Structure

```
FSPRACTICAL/
├── backend/                          # Spring Boot application
│   ├── pom.xml
│   └── src/main/java/com/auth/
│       ├── AuthApplication.java
│       ├── config/
│       │   ├── SecurityConfig.java
│       │   └── CorsConfig.java
│       ├── controller/
│       │   ├── AuthController.java
│       │   └── DashboardController.java
│       ├── model/
│       │   ├── User.java
│       │   └── Role.java
│       ├── dto/
│       │   ├── LoginRequest.java
│       │   ├── RegisterRequest.java
│       │   └── AuthResponse.java
│       ├── repository/
│       │   └── UserRepository.java
│       ├── security/
│       │   ├── JwtUtil.java
│       │   ├── JwtFilter.java
│       │   └── CustomUserDetailsService.java
│       └── service/
│           └── AuthService.java
│   └── src/main/resources/
│       └── application.properties
│
└── frontend/                         # React (Vite) application
    ├── package.json
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── App.css
        ├── pages/
        │   ├── LoginPage.jsx
        │   ├── RegisterPage.jsx
        │   └── DashboardPage.jsx
        ├── components/
        │   ├── ProtectedRoute.jsx
        │   └── AdminPanel.jsx
        └── services/
            └── api.js
```

---

## Proposed Changes

### Backend — Spring Boot

#### [NEW] pom.xml
Maven project with dependencies:
- `spring-boot-starter-web`
- `spring-boot-starter-security`
- `jjwt-api`, `jjwt-impl`, `jjwt-jackson` (v0.11.5) for JWT
- `spring-boot-starter-data-jpa` + `h2` (in-memory DB for simplicity)
- `lombok`

#### [NEW] application.properties
- H2 in-memory database config
- Server on port `8080`
- JWT secret key and expiration time

#### [NEW] User.java / Role.java
- `User` entity with `id`, `username`, `password`, `role` (enum: `ROLE_USER`, `ROLE_ADMIN`)
- JPA entity mapped to H2

#### [NEW] UserRepository.java
- Spring Data JPA repository, `findByUsername()`

#### [NEW] DTOs (LoginRequest, RegisterRequest, AuthResponse)
- `LoginRequest`: username, password
- `RegisterRequest`: username, password, role (optional, defaults to ROLE_USER)
- `AuthResponse`: token, role, username

#### [NEW] JwtUtil.java
- Generate JWT with subject=username, claim=role, expiry=1hr
- Validate token and extract claims

#### [NEW] JwtFilter.java (OncePerRequestFilter)
- Intercepts requests, reads `Authorization: Bearer <token>` header
- Validates token, sets SecurityContext authentication

#### [NEW] CustomUserDetailsService.java
- Implements `UserDetailsService`, loads user from H2 DB

#### [NEW] SecurityConfig.java
- Disable CSRF (stateless API)
- Permit `/api/auth/**` endpoints
- Protect `/api/dashboard` — require authentication
- Register JwtFilter before `UsernamePasswordAuthenticationFilter`
- Stateless session management

#### [NEW] CorsConfig.java
- Allow origin `http://localhost:5173` (Vite dev server)
- Allow headers: Authorization, Content-Type
- Allow methods: GET, POST, OPTIONS

#### [NEW] AuthController.java
- `POST /api/auth/register` — register new user, hash password with BCrypt
- `POST /api/auth/login` — authenticate, return JWT + role

#### [NEW] DashboardController.java
- `GET /api/dashboard` — protected, returns welcome message + user role

#### [NEW] AuthService.java
- Business logic for register/login
- Pre-seeds 2 users on startup via `CommandLineRunner`:
  - `user` / `password123` → `ROLE_USER`
  - `admin` / `admin123` → `ROLE_ADMIN`

---

### Frontend — React (Vite)

#### [NEW] Vite + React project
- Initialize with `create-vite` (React template)
- Install `react-router-dom` and `axios`

#### [NEW] App.jsx
- React Router setup with routes: `/login`, `/register`, `/dashboard`
- Default redirect to `/login`

#### [NEW] LoginPage.jsx
- Username + password form
- On submit → `POST /api/auth/login`
- Store JWT + role in `localStorage`
- Redirect to `/dashboard`

#### [NEW] RegisterPage.jsx
- Username + password + role selector form
- On submit → `POST /api/auth/register`
- Redirect to `/login` on success

#### [NEW] DashboardPage.jsx
- Fetch `GET /api/dashboard` with Bearer token
- Display welcome message and role
- **RBAC**: If role is `ROLE_ADMIN`, render an "Admin Panel" section with admin-only button and text

#### [NEW] ProtectedRoute.jsx
- Wrapper component that checks `localStorage` for token
- If no token → redirect to `/login`

#### [NEW] AdminPanel.jsx
- Renders admin-only UI: button + descriptive text block
- Only rendered when user role is `ROLE_ADMIN`

#### [NEW] api.js
- Axios instance with base URL `http://localhost:8080`
- Interceptor to attach `Authorization: Bearer <token>` header

#### [NEW] App.css
- Modern, premium dark-themed styling
- Glassmorphism cards, gradient backgrounds, smooth animations

---

## Verification Plan

### Automated Tests
1. Start backend: `mvn spring-boot:run` — verify server starts on port 8080
2. Start frontend: `npm run dev` — verify Vite dev server on port 5173

### Manual Verification (Browser)
1. Register a new user → verify success
2. Login with pre-seeded `user`/`password123` → verify JWT returned & stored
3. Access dashboard → verify welcome message displayed
4. Login with `admin`/`admin123` → verify Admin Panel visible
5. Clear localStorage → verify redirect to login (protected route)
6. Test CORS by checking no browser console errors
