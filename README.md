# HireSphere — Indian Job Recruitment Platform & Applicant Tracking System (ATS)

HireSphere is a full-stack **MERN** recruitment platform and Applicant Tracking System (ATS) designed for the Indian hiring market. It connects job seekers, recruiters, and administrators through complete hiring workflows—from recruiter verification and PDF resume parsing to interview scheduling, 100-point candidate evaluation, and downloadable offer letters.

---

## Key Features by Role

### 1. Job Seeker / Candidate Portal
- **Comprehensive Candidate Profile**: Manage Personal Info, Headline, Total Experience (Years), Professional Summary, Skills, Work Experience (with employment type, dates, and current role toggle), Education History (degree, specialization, institution, CGPA/percentage, years), Projects, Certifications, Professional Links (LinkedIn, GitHub, Portfolio), Achievements, and Awards.
- **Auto-Fill from PDF Resume**: Upload multi-page PDF resumes for layout-aware extraction across all profile sections, followed by an interactive **Review Extracted Resume Details** modal to edit and safely merge fields without overwriting existing profile data.
- **Profile Completeness Engine**: Real-time completion percentage calculated on save.
- **India-Focused Job Search & Discovery**: Filter openings by keyword, Indian tech hubs (Chandigarh, Mohali, Noida, Gurugram, Bangalore, Hyderabad, Pune, Mumbai, etc.), job type, experience level, and INR/LPA salary range with server-side pagination.
- **Skill Match Score**: Instant skill match calculation with matched and missing skill indicators on job listings and applications.
- **Application Status Tracker**: Visual multi-stage progression (`Applied` → `Under Review` → `Shortlisted` → `Interview Scheduled` → `Selected` / `Rejected`) with recruiter notes and scheduled interview links.
- **Official Offer Letters**: View, download (`.html`), and print/save as PDF formal offer letters sent by recruiters once selected.

### 2. Recruiter / Employer Portal
- **Admin-Gated Recruiter Onboarding**: Newly registered recruiters start with `approvalStatus: "pending"` and require administrator approval before signing in or accessing recruiter APIs.
- **Company Profile Management**: Maintain company details, website, industry, size, and headquarters location.
- **Job Posting Lifecycle**: Create, edit, close, and delete job listings with INR salary ranges, skills, vacancies, and deadlines.
- **Applicant ATS Pipeline**: Filter applicants, inspect skill match breakdowns and resumes, transition stages, and record internal notes.
- **Interview Scheduling & 100-Point Scorecard**: Schedule video/phone/onsite rounds and score candidates across Technical Knowledge (30), Problem Solving (25), Communication (20), Practical Skills (15), and Confidence & Fit (10).
- **Offer Letter Generation & Dispatch**: Generate formal offer letters using candidate, company, and role details with customizable CTC (INR/LPA), joining date, and special conditions; download or print to PDF; and send directly to `Selected` candidates with real-time notifications.
- **Hiring Funnel Analytics**: Stage conversion metrics and top job applicant rankings.

### 3. Administrator Console
- **Recruiter Approval Requests**: Dedicated dashboard console categorized into **Pending Requests**, **Approved Recruiters**, and **Rejected Recruiters** with Approve and confirmed Reject actions.
- **Company Verification Queue**: Approve or reject employer organization registrations with rejection feedback.
- **Job Moderation & User Directory**: Audit job listings, search users, and manage account statuses (`active`, `suspended`, `deactivated`).
- **Platform Analytics & Activity Audit Logs**: Overview KPIs and immutable system activity logs.

### Security & Authentication
- **JWT + bcryptjs** authentication with role-based access control (`candidate`, `recruiter`, `admin`).
- Backend middleware (`protect` & `authorize`) verifies live database status and blocks `pending`/`rejected` recruiters from all protected endpoints.
- **Forgot Password & Password Reset**: Time-limited SHA-256 hashed single-use reset tokens (`/forgot-password` → `/reset-password/:token`).

---

## Tech Stack

- **Frontend**: React 18, Vite 6, Tailwind CSS 3, Redux Toolkit, React Router 7, Axios, Lucide React, Socket.IO Client
- **Backend**: Node.js, Express.js 4, MongoDB & Mongoose 8, Socket.IO 4
- **Auth & Uploads**: `jsonwebtoken`, `bcryptjs`, `multer`, `pdf-parse`

---

## Project Structure

```text
HireSphere/
├── .env.example              # Environment variable template
├── .gitignore                # Git ignore rules (.env, node_modules, dist, uploads)
├── package.json              # Root convenience scripts
├── README.md
├── backend/
│   ├── config/db.js          # MongoDB / MongoDB Atlas connection
│   ├── controllers/          # Route handlers (auth, jobs, candidate, applications, interviews, feedback, admin, analytics)
│   ├── middleware/           # JWT auth, role & approval guards, Multer uploads, error handler
│   ├── models/               # Mongoose schemas (User, Company, Job, CandidateProfile, Application, Interview, etc.)
│   ├── routes/               # Express REST API routers
│   ├── tests/verifyWorkflow.js
│   ├── utils/                # Resume PDF parser, skill match score, offer letter template, seed script
│   └── server.js             # Express + Socket.IO entry point
└── frontend/
    ├── src/
    │   ├── components/       # Navbar, Sidebar, Modal, JobCard, ScorecardModal, OfferLetterModal, ResumeReviewModal
    │   ├── pages/            # Public, Auth, Candidate, Recruiter, and Admin pages
    │   ├── redux/            # Redux Toolkit store & slices
    │   ├── services/api.js   # Axios client with JWT interceptor
    │   └── utils/            # Indian locations, INR/LPA & IST formatters
    └── vite.config.js        # Dev proxy (/api & /uploads -> localhost:5001)
```

---

## Local Setup & Installation

### Prerequisites
- **Node.js** v18+ (tested with Node 26)
- **MongoDB** (local instance or **MongoDB Atlas** cluster)

### 1. Clone & Configure Environment
```bash
git clone <your-github-repo-url>
cd HireSphere
cp .env.example .env
```
Edit `.env` and fill in your `MONGO_URI` (local or MongoDB Atlas) and `JWT_SECRET`.

### 2. Install Dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

### 3. Seed Sample Indian Recruitment Data
```bash
npm run seed
```

### 4. Run Development Servers
In two terminals from the project root:
```bash
# Terminal 1 — Backend API (http://localhost:5001)
npm run dev:backend

# Terminal 2 — Frontend Vite App (http://localhost:5173)
npm run dev:frontend
```

### 5. Build & Verify
```bash
# Build frontend production bundle
npm run build

# Run backend ATS end-to-end verification suite
npm run test:workflow
```

---

## Pre-Seeded Demo Accounts

All seeded accounts use the password: `password123`

| Role | Name | Email | Password |
| :--- | :--- | :--- | :--- |
| **Admin** | Nishant Rana | `admin@hiresphere.com` | `password123` |
| **Recruiter** | Priya Malhotra | `recruiter@techcorp.com` | `password123` |
| **Candidate** | Ananya Sharma | `candidate@example.com` | `password123` |

---

## Core REST API Endpoints

| Module | Endpoints |
| :--- | :--- |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/forgot-password`, `GET /api/auth/reset-password/:token`, `PUT /api/auth/reset-password/:token` |
| **Candidate** | `GET /api/candidate/profile`, `PUT /api/candidate/profile`, `POST /api/candidate/resume` |
| **Jobs** | `GET /api/jobs`, `GET /api/jobs/:id`, `GET /api/jobs/recruiter/my-jobs`, `POST /api/jobs`, `PUT /api/jobs/:id`, `PATCH /api/jobs/:id/close`, `DELETE /api/jobs/:id` |
| **Applications** | `POST /api/applications`, `GET /api/applications/my`, `GET /api/applications/job/:jobId`, `PATCH /api/applications/:id/status` |
| **Companies** | `GET /api/companies`, `POST /api/companies`, `GET /api/companies/my`, `PUT /api/companies/:id` |
| **Interviews & Feedback** | `POST /api/interviews`, `GET /api/interviews/my`, `PUT /api/interviews/:id`, `PATCH /api/interviews/:id/cancel`, `POST /api/feedback` |
| **Analytics & Offers** | `GET /api/analytics/recruiter`, `POST /api/analytics/offer-letter`, `POST /api/analytics/offer-letter/send`, `GET /api/analytics/offer-letter/:applicationId/download` |
| **Admin** | `GET /api/admin/analytics`, `GET /api/admin/recruiters/pending\|approved\|rejected`, `PATCH /api/admin/recruiters/:id/approve\|reject`, `GET /api/admin/companies`, `PATCH /api/admin/companies/:id/verify`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/status`, `GET /api/admin/jobs`, `PATCH /api/admin/jobs/:id/moderate`, `GET /api/admin/logs` |
| **Notifications** | `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all` |

## Live Demo

- **Live Website:** https://hiresphere.amplify.app
