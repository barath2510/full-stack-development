# Classbook — Student Management System

A small student directory for the Week 4 full-stack project. Search by name, roll number, course or email. Add, read, edit and delete students, with confirmation before deletion. Roll numbers and emails must be unique.

React renders the page. Express on Node.js serves both the compiled page and the REST API. The API validates fields and uses the mysql2 connection pool with parameterized SQL. All records are stored in MySQL. Only the server reads database credentials.

## Run locally with Node and MySQL

1. Install Node.js 24 LTS and MySQL Server 8.4. Start MySQL. MySQL Workbench alone does not include a running server.
2. In MySQL Workbench, connect to the local server as an administrator. Open **setup.sql** and execute the entire script once. This creates the database and a local application account. The example password is for a local exercise only. If changing it, use the same value in .env.
3. Extract the ZIP fully. In the folder containing package.json open PowerShell and run the following commands.

```powershell
Copy-Item .env.example .env
npm ci
npm run dev
```

On macOS or Linux use `cp .env.example .env` for the first command. Adjust DB_PORT in .env if MySQL uses a port other than 3306. The app creates the students table at startup. Open **http://127.0.0.1:3000**. Keep the terminal running. Stop with Ctrl+C. After editing React or CSS, restart with npm run dev to rebuild. For subsequent launches without changes use npm start.

Optional sample records are in demo.sql. Run it once in Workbench after the app starts and refresh the page. These records are fictional.

## Alternative local setup with Docker Desktop

If using Docker Compose, skip the manual steps above. Start Docker Desktop and run this from the project folder.

```sh
docker compose up --build
```

Open http://127.0.0.1:3000 after MySQL initializes and the web service starts. Stop with `docker compose down`. The named volume keeps your data. This database is independent of any locally installed MySQL server. Passwords apply at volume creation.

## Verify

Open http://127.0.0.1:3000/api/health and check for {"status":"ok"}. With the manual setup, run `npm test` in a second terminal using a local practice database. The integration test creates a temporary student and removes it. It covers invalid fields, duplicates, CRUD, search and missing IDs.

For a browser check, add Mira Sen, ST105, mira@example.org, Economics, year 1. Reload, search for Mira, edit the year to 2 and save. Try deleting, cancel once, then confirm. Verify that searching ST105 returns no rows.

## REST API

- GET /api/students lists all records, newest first. Add ?q=physics for a case-insensitive partial search.
- GET /api/students/1 retrieves one student by database ID.
- POST /api/students creates a student and returns its ID.
- PUT /api/students/1 replaces all editable fields.
- DELETE /api/students/1 removes the student.

POST and PUT expect application/json with a numeric year from 1 through 6.

```json
{"roll":"ST105","name":"Mira Sen","email":"mira@example.org","course":"Economics","year":1}
```

## Troubleshooting

- ECONNREFUSED means the server could not reach MySQL. Check the service, DB_HOST and DB_PORT.
- Access denied means the .env credentials or account host do not match MySQL. Running setup.sql again keeps an existing account's password.
- If port 3000 is occupied, change PORT in .env to 3001 and open that port.
- If the page is blank, run npm run dev and use the local URL. Opening index.html directly skips Express.
- For public hosting and submission, read SUBMISSION.md. This is a single-user demo without authentication. Use fictional data only.
