# Full Stack Todo Management Application

A cloud-deployed full-stack Todo management application built using FastAPI, PostgreSQL, Bootstrap and Vanilla JavaScript. The application provides secure user authentication and personalized task management through RESTful APIs.

## Live Demo

- Frontend: https://fastapi-todo-frontend-40m8.onrender.com/login.html
- Backend API: https://fastapi-todo-fullstack-85h5.onrender.com
- API Documentation: https://fastapi-todo-fullstack-85h5.onrender.com/docs

## Features

- User registration and login
- JWT-based authentication
- Secure password hashing using Argon2
- User-specific task management
- Create, read, update and delete tasks
- Dynamic dashboard statistics
- Real-time task search
- Task status filtering
- Responsive Bootstrap interface
- Loading indicators and notifications
- Session expiration handling
- Cloud database integration
- Automatic deployment through GitHub and Render

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | HTML, Bootstrap 5, Vanilla JavaScript |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Validation | Pydantic |
| Authentication | JWT, PyJWT |
| Password Hashing | pwdlib, Argon2 |
| Database Migration | Alembic |
| Package Management | uv |
| Backend Hosting | Render Web Service |
| Frontend Hosting | Render Static Site |
| Cloud Database | Neon PostgreSQL |
| Version Control | Git, GitHub |

## System Architecture

The application follows a three-tier architecture consisting of a presentation layer, an application layer and a database layer.

```mermaid
flowchart TD
    A[Client Browser] --> B[Frontend - Render Static Site]
    B <-->|HTTPS REST API and JWT| C[FastAPI - Render Web Service]
    C <--> D[SQLAlchemy ORM]
    D <--> E[Neon PostgreSQL]
    F[GitHub Repository] -->|Auto Deployment| B
    F -->|Auto Deployment| C
    G[pgAdmin] <--> E
```

## API Endpoints

| Method | Endpoint | Authentication |
|---|---|---|
| POST | /register | No |
| POST | /login | No |
| GET | /me | Yes |
| GET | /getalltodo | Yes |
| GET | /gettodo/{id} | Yes |
| POST | /createtodo | Yes |
| PUT | /updatetodo/{id} | Yes |
| DELETE | /deletetodo/{id} | Yes |

## Authentication Workflow

1. The user registers with a username, email and password.
2. The backend hashes the password before storing it.
3. The user logs in using their credentials.
4. The backend validates the credentials and generates a JWT access token.
5. The frontend stores the token and sends it through the Authorization header.
6. Protected endpoints validate the token and identify the authenticated user.
7. Database queries restrict task access to the authenticated user.
8. Logout removes the stored token.

## Database Design

The database contains two primary entities:

- User: Stores user identity and hashed password.
- Todo: Stores task title, description, completion status and owner reference.

A one-to-many relationship connects users and Todo records.

```mermaid
erDiagram
    USERS ||--o{ TODOS : owns
    USERS {
        int id PK
        string username
        string email
        string hashed_password
    }
    TODOS {
        int id PK
        string title
        string description
        boolean completed
        int user_id FK
    }
```

## Local Installation

### 1. Clone the repository

```bash
git clone https://github.com/Gokul66-ub/fastapi-todo-fullstack.git
cd fastapi-todo-fullstack
```

### 2. Install dependencies

```bash
uv sync
```

### 3. Configure environment variables

Create a `.env` file inside the backend directory.

```env
DATABASE_URL=postgresql+psycopg://username:password@localhost:5432/database_name
SECRET_KEY=your_generated_secret_key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

Create the local PostgreSQL database before running migrations. Never commit actual credentials to GitHub.

### 4. Run database migrations

```bash
cd backend
uv run alembic upgrade head
```

### 5. Start the backend

```bash
uv run uvicorn main:app --reload
```

### 6. Start the frontend

Open a separate terminal from the project root.

```bash
cd frontend
python -m http.server 5500
```

For local development, configure `frontend/config.js`:

```javascript
const API_BASE_URL = "http://127.0.0.1:8000";
```

Open http://localhost:5500/login.html in your browser.

## Application Screenshots

### Login Page
![Login Page](screenshots/login.png)

### Registration Page
![Registration Page](screenshots/register.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)



## Deployment

The frontend is deployed using Render Static Site, while the backend is deployed using Render Web Service. Neon provides the cloud PostgreSQL database.

GitHub integration enables automatic redeployment whenever changes are pushed to the configured branch.

Database schema migrations are managed using Alembic.

## Current Limitations

- Free-tier hosting may introduce cold-start delays.
- Authentication currently uses access tokens stored in localStorage.
- Refresh tokens and application-level rate limiting are not implemented.
- Automated CI testing is not yet configured.

## Future Improvements

- Refresh token authentication
- Secure cookie-based authentication
- API rate limiting
- Automated testing using pytest
- GitHub Actions CI pipeline
- Docker containerization
- Task pagination and sorting
- Application monitoring and logging

## Author

**Gokul E.**

GitHub: https://github.com/Gokul66-ub