# CareerFit AI — AI-Powered Career Assistant & Resume Optimization Platform

> **Final-Year Major Project**: A modern, production-grade MERN stack web application featuring intelligent resume parsing, ATS scoring & keyword analysis, AI mock interview preparation with real-time answer evaluation, actionable resume enhancement suggestions, and a live role-tailored resume builder with PDF export.

---

## 🌟 Key Features

### 1. 📄 Smart Resume Upload & Parsing
- Multi-format support: **PDF** and **DOCX** files (up to 5MB) handled via Multer.
- Text & structural extraction using `pdf-parse` and `mammoth`.
- Automatic detection of contact information, technical skills, employment history, education, and projects.

### 2. 📊 ATS Match Score & In-Depth Analytics
- Computes overall ATS score (0–100%) against specific target roles and optional job descriptions.
- Detailed sub-score breakdowns: **Keyword Match**, **Experience Impact**, **Skills Alignment**, **Education**, and **Formatting / Readability**.
- Matched keywords vs. missing critical keywords chip clouds.
- Identifies candidate strengths, areas for improvement, and skill gaps.
- Interactive **Radar Charts** and **Progress Rings** built with Recharts.

### 3. 🎯 Personalized AI Mock Interview Prep
- Dynamically generates role-tailored interview questions categorized into **Technical**, **Behavioral (STAR)**, **Situational**, and **System Design**.
- Customizable question count and difficulty levels (Junior, Mid, Senior, Lead).
- **Interactive Practice Mode**: Answer questions on-screen and receive instant AI feedback with score ratings, positive remarks, and constructive tips for improvement.

### 4. 💡 Actionable Resume Improvement Suggestions
- Specific, prioritized recommendations categorized by urgency: **High**, **Medium**, and **Low**.
- Side-by-side **Before vs. After** bullet point rewrites leveraging the Google X-Y-Z formula (*Accomplished [X] as measured by [Y], by doing [Z]*).
- Skills expansion recommendations (skills to add or highlight based on market trends).
- Formatting, brevity, and action verb optimizations.

### 5. 🛠️ Role-Tailored Resume Builder & PDF Exporter
- AI transforms the base resume into a tailored version for specific job roles and job descriptions.
- **Three Professional Templates**:
  - **Modern**: Contemporary sans-serif with vibrant accent banners.
  - **Classic**: Timeless serif typography, elegant horizontal rules, and traditional corporate layout.
  - **Minimal**: Crisp mono-accent styling with generous whitespace.
- **Interactive Dual-Pane Editor**: Edit contact info, summary, skills, experience bullets, and projects in real time with instant live synchronization to the A4 canvas.
- **Server-Side PDF Generation**: One-click download of pixel-perfect vector PDFs via `pdfkit`.

### 6. 🕒 Centralized History & Activity Hub
- Unified timeline tracking all past ATS analyses, generated interview question sets, suggestions, and tailored resumes.
- Instant search filter by role or title, and one-click deletion or report view.

---

## 🏗️ Architecture & Tech Stack

### Frontend
- **Framework**: React 18 with Vite
- **Routing**: React Router v6 (Protected routes, Auth/App layouts)
- **Styling**: Tailwind CSS with custom color palette, glassmorphism, responsive dark/light mode
- **State Management**: Zustand (Auth store with token sync, Theme store)
- **Forms**: React Hook Form
- **Data Visualization**: Recharts (Radar charts, Bar charts, Responsive containers)
- **Icons & Feedback**: Lucide React, React Hot Toast

### Backend
- **Runtime & Framework**: Node.js, Express.js (MVC architecture)
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (Access token in headers + httpOnly cookie support), Bcrypt password hashing
- **File Parsing**: `pdf-parse`, `mammoth`
- **PDF Generation**: `pdfkit`
- **AI Integration**: Multi-provider support (Google Gemini, OpenAI GPT-4o, Anthropic Claude) with structured JSON prompt engineering and automatic fallback logic
- **Security & Quality**: Helmet, CORS, Express Rate Limit, Morgan logger, Winston logger

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.0.0 or higher recommended)
- [MongoDB](https://www.mongodb.com/) (Local instance or MongoDB Atlas cluster URI)
- AI API Key (Google Gemini recommended for free tier, or OpenAI / Claude)

---

### Step 1: Clone & Install Dependencies

From the project root:

```bash
# Install root concurrency tools
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

---

### Step 2: Configure Environment Variables

#### 1. Server Configuration (`server/.env`)
Copy `server/.env.example` to `server/.env`:

```env
NODE_ENV=development
PORT=5000

# MongoDB Connection
MONGO_URI=mongodb://localhost:27017/careerfit_ai

# JWT Secret
JWT_SECRET=your_super_secret_jwt_key_change_in_production_min_32_chars
JWT_EXPIRES_IN=7d
JWT_COOKIE_EXPIRES_IN=7

# AI Provider Configuration (gemini | openai | claude)
AI_PROVIDER=gemini
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-1.5-pro

# File Upload & CORS
MAX_FILE_SIZE_MB=5
UPLOAD_DIR=uploads
CLIENT_URL=http://localhost:5173
```

#### 2. Client Configuration (`client/.env`)
Copy `client/.env.example` to `client/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

### Step 3: Run the Application

You can launch both frontend and backend concurrently from the root directory:

```bash
# In the root directory:
npm run dev
```

Or run each service individually:

```bash
# Terminal 1: Backend API (runs on http://localhost:5000)
cd server
npm run dev

# Terminal 2: Frontend Client (runs on http://localhost:5173)
cd client
npm run dev
```

Open your browser and navigate to **`http://localhost:5173`**.

---

## 📡 API Endpoints Reference

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register a new user | No |
| `POST` | `/api/auth/login` | Login user & issue JWT | No |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | Yes |
| `PATCH` | `/api/auth/profile` | Update user name & target role | Yes |
| `POST` | `/api/resume/upload` | Upload & parse PDF/DOCX resume | Yes |
| `GET` | `/api/resume` | List all user uploaded resumes | Yes |
| `POST` | `/api/analysis/:resumeId` | Run ATS match score analysis | Yes |
| `GET` | `/api/analysis/history/all` | List user's analysis history | Yes |
| `POST` | `/api/interview/generate` | Generate mock interview questions | Yes |
| `POST` | `/api/interview/evaluate` | Evaluate candidate's mock answer | Yes |
| `POST` | `/api/suggestions/:resumeId` | Generate resume improvement tips | Yes |
| `POST` | `/api/generate-resume` | Generate role-tailored resume | Yes |
| `PATCH` | `/api/generate-resume/:id` | Update customized resume content | Yes |
| `GET` | `/api/generate-resume/:id/pdf` | Export & download resume as PDF | Yes |

---

## 🛡️ License

This project is developed for educational and academic submission purposes.
