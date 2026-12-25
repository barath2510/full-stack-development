# Week 4 submission

## GitHub repository

Create an empty repository under the project owner's account. Open a terminal in the extracted folder. Replace YOUR_REPOSITORY_URL with the repository's HTTPS URL.

```sh
git init
git add .
git status
git commit -m "Build student management system with React, Express and MySQL"
git branch -M main
git remote add origin YOUR_REPOSITORY_URL
git push -u origin main
```

Review the staged files before committing. Keep .env, logs, private credentials and real student records out of the repository.

## Hosted demo

Use a Docker-capable web host and a persistent MySQL 8.4 database. Deploy the **Dockerfile** from the repository root. The Compose configuration is for local use. Create an empty database and give its app user SELECT, INSERT, UPDATE, DELETE and CREATE access to that database only.

Set DB_HOST, DB_PORT, DB_NAME, DB_USER and DB_PASSWORD in the host's secret settings. Use the database hostname from your provider. Set DB_TLS=true for a TLS endpoint trusted by Node. If your provider uses a private CA, mount its CA file and set NODE_EXTRA_CA_CERTS to that path. Leave LOCAL_COMPOSE unset. Use the host's PORT or 3000. Set the health check path to /api/health.

Enable HTTPS and restrict access to reviewers at the hosting layer. This demo has no login. Anyone with access can read and change all rows. Use fictional records only. Open the hosted URL, add a sample, reload, search, edit and delete it. Share the working HTTPS address and arrange reviewer access.

## LinkedIn draft

Week 4 project — Student Management System

I worked on a full-stack student directory using React.js, Node.js, Express.js and MySQL. The app supports adding, viewing, editing, deleting and searching student records. I learned how a React form connects to a REST API, how MySQL preserves changes after a refresh and how to handle duplicate roll numbers and emails.

GitHub — [repository URL]

Live demo — [hosted URL]

#ReactJS #NodeJS #ExpressJS #MySQL #FullStackDevelopment

Personalize this draft to match your own contribution, replace both links, and add the demo if useful. Submit the repository, live website and published post links. Check the other three weekly projects separately before claiming completion.
