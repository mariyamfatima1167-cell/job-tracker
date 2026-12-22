# Job Application Tracker

A full-stack web app for tracking job applications. It currently runs locally.

## Features
- Email sign-up, sign-in and sign-out
- Add, edit and delete applications
- Drag-and-drop Kanban board with six statuses
- Search, status filter and sorting
- Insights page with counts by status
- Row-level security, so users see only their own applications

## Tech stack
- Next.js, React and TypeScript
- AWS Amplify (Gen 3): authentication and data API
- PostgreSQL
- Docker: runs the backend locally

## AI assistance
I built this with help from AI tools:
- **Codex** wrote and updated application code
- **Claude** helped with AWS setup, commands, troubleshooting and Codex prompts
- **ChatGPT** helped with setup steps and prompts

## Run locally
You need Node.js 24+, AWS CLI v2 and Docker Desktop (running).

```
npm install
aws amplifygen3 local run
```

Then open http://localhost:3000.
