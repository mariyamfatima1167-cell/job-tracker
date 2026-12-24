# Trackwise: Job search, in focus

**Live app:** https://job-tracker-pgsbm4.amplify.app/

Trackwise helps students and freshers organise their job search: see which roles fit their skills, learn what is missing, and keep track of every application in one place.

## Why
When you apply to many jobs, it is easy to forget where you applied, who needs a follow-up and what to learn next. Trackwise keeps that in one dashboard.

Trackwise does not apply to jobs for you. You apply on the company's site or a job portal, then record it here.

## Features
- **Accounts:** email and password sign-up and sign-in
- **My profile:** headline, education, skills, projects and portfolio links
- **Career paths:** skill-based role suggestions, missing skills and roadmaps with checkboxes
- **Applications:** add, edit, delete, search, filter and sort
- **Kanban board:** move applications between Applied, In Review, Interview, Offer, Rejected and Withdrawn
- **Follow up today:** highlights active applications with no update in 7 days
- **Insights:** application counts by status

Career suggestions use a fixed list of roles and skills stored in the code, not an AI model.

## Try it
1. Open the live app and sign up.
2. Set up your profile and add some skills.
3. Open Career paths and pick a role.
4. Add an application and move it on the board.

Please do not enter sensitive personal information.

## Tech stack
- Next.js, React and TypeScript
- New AWS Amplify (Gen 3): hosting, authentication and data API
- PostgreSQL with SQL migrations
- Docker, for the local backend

## Privacy and security
PostgreSQL row-level security restricts each user to their own data.

**Known limitation:** email verification is turned off so that new users can start immediately.

## Run locally
You need Node.js 24 or later, AWS CLI v2 with `amplifygen3`, and Docker Desktop (running).

```bash
git clone https://github.com/mariyamfatima1167-cell/job-tracker.git
cd job-tracker
npm install
aws amplifygen3 local run
```

Then open http://localhost:3000.

## Deploy
```bash
aws login
aws amplifygen3 deploy                    # preview
aws amplifygen3 deploy --env production   # live
```

## AI assistance
- **Codex** wrote and updated application code, using the AWS Amplify skill
- **Claude** helped with AWS setup, troubleshooting, prompts and documentation
- **ChatGPT** helped with setup steps and prompts

## License
MIT. See [LICENSE](LICENSE).
