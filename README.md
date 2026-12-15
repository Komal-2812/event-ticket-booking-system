# Evently --- Event Ticket Booking System

A full-stack application for discovering events, booking tickets and
managing bookings. Built with **React, FastAPI and PostgreSQL** as part
of the Incubyte Software Craftsperson Apprentice assessment.

**Live demo:** [Open
Evently](https://event-ticket-booking-system-ten-hazel.vercel.app)\
**API:**
[Backend](https://event-ticket-booking-system-rhoa.onrender.com) · [API
documentation](https://event-ticket-booking-system-rhoa.onrender.com/docs)

## What you can do

-   Create an account and log in.
-   Browse upcoming events and search or filter the listings.
-   Book tickets and view your bookings.
-   Cancel eligible bookings.
-   Use admin features to create and update events and manage seat
    availability.

## Built with

  -----------------------------------------------------------------------
  Frontend                Backend                 Data & testing
  ----------------------- ----------------------- -----------------------
  React, JavaScript,      Python, FastAPI, REST   PostgreSQL, SQLAlchemy,
  Vite, HTML, CSS         API, JWT                Alembic, Pytest, HTTPX

  -----------------------------------------------------------------------

## Project structure

``` text
event-ticket-booking-system/
├── backend/
│   ├── alembic/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── repositories/
│   │   ├── schemas/
│   │   └── services/
│   ├── tests/
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   └── src/
├── prompts/
├── screenshots/
├── test-report.txt
└── README.md
```

## Run locally

### 1. Get the code

``` bash
git clone https://github.com/Komal-2812/event-ticket-booking-system.git
cd event-ticket-booking-system
```

### 2. Configure and start the backend

``` bash
cd backend
python -m venv .venv
```

Activate the environment on Windows:

``` cmd
.venv\Scripts\activate
```

Install dependencies:

``` bash
pip install -r requirements.txt
```

Create `backend/.env` using `.env.example` as a guide:

``` env
POSTGRES_USER=your_postgres_user
POSTGRES_PASSWORD=your_postgres_password
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=tickets
SECRET_KEY=your_secret_key
```

Create a PostgreSQL database named `tickets`, then apply migrations and
start the API:

``` bash
alembic upgrade head
uvicorn app.main:app --reload
```

Backend: `http://localhost:8000`\
API docs: `http://localhost:8000/docs`

### 3. Start the frontend

Open a second terminal:

``` bash
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`

Keep both servers running. Ensure the frontend API base URL is
configured for the backend address you are using. Use your own
credentials and keep `.env` out of Git.

## Tests

Run the backend tests from the `backend/` directory:

``` bash
python -m pytest -v
```

**Latest reported result:** `57 passed, 1 warning`\
See [`test-report.txt`](test-report.txt) for the test report.

Build the frontend:

``` bash
cd frontend
npm run build
```

### My AI Usage

I used AI-assisted tools during different stages of development:

- **ChatGPT:** Primarily for backend development guidance, debugging, understanding implementation approaches and improving existing code.
- **Claude:** For additional coding assistance, exploring solutions and reviewing development approaches.

Due to usage limitations across AI platforms, I relied more extensively on ChatGPT to maintain development progress and continue learning.

AI tools helped me explore solutions, understand unfamiliar concepts and work through technical challenges. I treated their suggestions as assistance. My responsibility was to understand the implementation, review suggestions and validate the behaviour rather than blindly rely on generated code.

This experience reinforced the importance of combining AI assistance with careful reasoning and ownership of development decisions.

### AI Conversation History

I was unable to collect and export the complete AI conversation history for every tool and session before the original submission deadline. I want to be transparent that this means my original submission did not fully meet the assessment's AI chat-history requirement.

I have subsequently updated the `prompts/` folder with the AI conversation share links that I could retrieve. These links do not necessarily represent every conversation or the complete history of all sessions.

## Possible next improvements

-   Expand automated frontend and integration test coverage.
-   Strengthen error handling and monitoring.
-   Add a CI/CD workflow.

## About

**Komal Suthar**\
[GitHub](https://github.com/Komal-2812)
