**# Evently – Event Ticket Booking System**



**A full-stack web application for discovering events, booking tickets, and managing event bookings. Evently provides user authentication, event search and filtering, ticket booking and cancellation, and administrative event management.**



**## Features**



**### User Features**

**- User registration and login.**

**- View upcoming events.**

**- Search and filter events.**

**- Book one or more tickets for an event.**

**- View personal bookings.**

**- Cancel eligible bookings.**



**### Admin Features**

**- Create and update events.**

**- Manage event seat availability.**

**- View and manage event information.**



**### Backend Features**

**- RESTful API built with FastAPI.**

**- JWT-based authentication.**

**- PostgreSQL database integration.**

**- SQLAlchemy ORM.**

**- Alembic database migrations.**

**- Input validation and business-rule handling.**

**- Automated backend tests using Pytest.**



**## Technology Stack**



**| Area | Technologies |**

**|---|---|**

**| Frontend | React, JavaScript, HTML5, CSS3 |**

**| Frontend tooling | Vite |**

**| Backend | Python, FastAPI |**

**| Database | PostgreSQL |**

**| ORM | SQLAlchemy |**

**| Migrations | Alembic |**

**| Authentication | JWT |**

**| Testing | Pytest, HTTPX |**

**| Version control | Git and GitHub |**



**## Project Structure**



**```text**

**event-ticket-booking/**

**│**

**├── backend/**

**│   ├── alembic/**

**│   ├── app/**

**│   │   ├── api/**

**│   │   ├── core/**

**│   │   ├── database/**

**│   │   ├── models/**

**│   │   ├── repositories/**

**│   │   ├── schemas/**

**│   │   ├── services/**

**│   │   └── main.py**

**│   ├── scripts/**

**│   ├── tests/**

**│   ├── .env.example**

**│   ├── alembic.ini**

**│   └── requirements.txt**

**│**

**├── frontend/**

**│   ├── public/**

**│   ├── src/**

**│   ├── package.json**

**│   └── vite.config.js**

**│**

**├── prompts/**

**├── screenshots/**

**├── test-report.txt**

**└── README.md**

**```**



**## Prerequisites**



**Install the following before running the application:**



**- Python 3.10 or later**

**- Node.js and npm**

**- PostgreSQL**

**- Git**



**## Setup and Installation**



**### 1. Clone the repository**



**```bash**

**git clone https://github.com/Komal-2812/event-ticket-booking-system.git**

**cd event-ticket-booking**

**```**



**### 2. Backend Setup**



**Open a terminal in the project root.**



**Create and activate a Python virtual environment:**



**\*\*Windows CMD:\*\***



**```cmd**

**cd backend**

**python -m venv .venv**

**.venv\\Scripts\\activate**

**```**



**Install the dependencies:**



**```cmd**

**pip install -r requirements.txt**

**```**



**### 3. Database Configuration**



**Create a PostgreSQL database named `tickets` using pgAdmin or the PostgreSQL command line.**



**Copy the example environment file:**



**```cmd**

**copy .env.example .env**

**```**



**Open `backend/.env` and update the values for your local PostgreSQL setup:**



**```env**

**POSTGRES\_USER=postgres**

**POSTGRES\_PASSWORD=your\_postgres\_password**

**POSTGRES\_HOST=localhost**

**POSTGRES\_PORT=5432**

**POSTGRES\_DB=tickets**

**SECRET\_KEY=your\_secure\_random\_secret**

**```**



**Use your own local credentials. Do not commit the `.env` file or expose its contents.**



**### 4. Run Database Migrations**



**Make sure you are inside the `backend` directory and your virtual environment is active.**



**```cmd**

**alembic upgrade head**

**```**



**This applies the database migrations.**



**### 5. Start the Backend Server**



**```cmd**

**uvicorn app.main:app --reload**

**```**



**The backend will be available at:**



**- API: http://localhost:8000**

**- API documentation: http://localhost:8000/docs**

**- Health check: http://localhost:8000/api/health**



**### 6. Frontend Setup**



**Open a second terminal in the project root.**



**```cmd**

**cd frontend**

**npm install**

**npm run dev**

**```**



**The frontend will be available at:**



**http://localhost:5173**



**Keep both the backend and frontend servers running while using the application.**



**\*\*Note:\*\* The frontend currently connects to `http://localhost:8000`. If your backend runs at a different address, update `API\_URL` in `frontend/src/services/api.js`.**



**## Running Tests**



**Run backend tests from the `backend` directory with the virtual environment activated:**



**```cmd**

**python -m pytest -v**

**```**



**### Latest Test Results**



**```text**

**57 passed, 1 warning**

**```**



**The test report is available in \[`test-report.txt`](test-report.txt).**



**## Frontend Production Build**



**To create a production build:**



**```cmd**

**cd frontend**

**npm run build**

**```**



**To run the linter:**



**```cmd**

**npm run lint**

**```**



**## Application Screenshots**



**Add screenshots of the actual running application to the `screenshots/` directory.**



**### Home / Events**



**!\[Event listing](screenshots/homepage.png)**



**### Login and Registration**



**!\[Login page](screenshots/login.png)**



**### Event Search and Filters**



**!\[Event search and filters](screenshots/events-search.png)**



**### Ticket Booking**



**!\[Ticket booking](screenshots/booking.png)**



**### My Bookings**



**!\[My bookings](screenshots/my-bookings.png)**



**### Admin Event Management**



**!\[Admin event management](screenshots/admin-dashboard.png)**



**## My AI Usage**



**I used \*\*ChatGPT\*\* as an AI assistance tool during the development of this assessment.**



**I used it to:**

**- Discuss the project requirements and break them into manageable tasks.**

**- Explore backend API structure, database design, and implementation approaches.**

**- Understand errors and troubleshoot issues during development.**

**- Review implementation ideas and improve code readability.**

**- Support test-related work and understand test results.**

**- Organize project documentation and prepare the README.**



**I treated AI suggestions as assistance rather than automatically accepting every output. I reviewed the suggestions, adapted them to the project, ran the application, and used automated tests and frontend builds to verify the implementation.**



**\*\*My reflection:\*\* AI helped me explore solutions and resolve issues more efficiently. However, it also reinforced the importance of understanding the code, checking assumptions, and testing changes instead of relying only on generated answers. I learned that AI is most useful when combined with careful reasoning, verification, and ownership of the final implementation.**



**## Future Improvements**



**- Add automated frontend tests.**

**- Add CI/CD workflows.**

**- Deploy the frontend and backend.**

**- Improve application monitoring and error handling.**



**## Author**



**\*\*Komal Suthar\*\***



**GitHub: https://github.com/Komal-2812**





