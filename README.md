<<<<<<< HEAD
# OptimaAI — Gamified Productivity Planner & AI Daily Coach

Welcome to **OptimaAI**, a modern SaaS-style productivity portal and task manager that combines priority categorization with a daily AI performance auditor, streak flame milestones, and role-playing game (RPG) level-up progression.

---

## 🚀 Key Features

1. **Step-by-Step Onboarding**: Welcome hero sections, secure email/password auth gateways, plan selectors (Free Trial vs. Pro), mandatory goal setup, and baseline self-assessments (1-10 slider).
2. **Priority Task Manager**: Dynamic high/medium/low priority selectors, tags, filter widgets, and confetti-burst visual celebrations upon completion.
3. **Daily Check-In Audit**: Reflective self-ratings combined with planned-vs-completed task calculations to output a 0-100 productivity score.
4. **AI Performance Evaluation**: Integration with Gemini API (`gemini-1.5-flash`) that reviews notes and task logs to deliver structured advice on strengths, pacing advice, and actionable daily tips.
5. **Gamification & Accomplishments**: Unlock milestone badges (First Step, Consistency King, Goal Gladiator, Perfect Harmony) and collect XP points to level up.
6. **Dark Mode & Responsive UI**: Seamlessly toggles theme variables with fluid transitions. Bottom tab bars provide a native app feel on mobile screens.

---

## 📁 Project Structure

```text
to-do-list/
├── backend/
│   ├── app/
│   │   ├── config.py       # Configuration & .env validations
│   │   ├── database.py     # SQLAlchemy DB connection engine (SQLite fallback)
│   │   ├── models.py       # SQL tables: Users, Profiles, Tasks, CheckIns, Subscriptions, Achievements
│   │   ├── schemas.py      # Input/Output validation models via Pydantic
│   │   ├── auth.py         # Passlib password hashes and Jose JWT tokens
│   │   ├── payment.py      # Razorpay order creator and checkouts
│   │   ├── ai.py           # Gemini AI connectors with fallback heuristical generators
│   │   └── main.py         # Router endpoints, middleware registries, level-up calculators
│   └── requirements.txt    # Python library package manifest
│
└── frontend/
    ├── src/
    │   ├── components/     # Reusable items: Navbar, Sidebar, DarkModeToggle
    │   ├── context/        # Providers: AuthContext, ThemeContext
    │   ├── pages/          # Landing, Auth, Pricing, Onboardings, Dashboard, CheckIn, History, Profile
    │   ├── utils/          # api.js fetch helper (attaches Bearer tokens)
    │   ├── App.jsx         # Navigation paths & router guards
    │   ├── index.css       # Tailwind entry styles & animations keyframes
    │   └── main.jsx        # App mounting entry point
    └── package.json        # Frontend NPM script libraries
```

---

## 🛠️ Installation & Setup

### 1. Prerequisites
Ensure you have the following installed on your local system:
- **Node.js** (v18 or higher) and **npm**
- **Python** (v3.10 or higher)

---

### 2. Backend Setup
1. Open a terminal path in the `backend` folder:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # Windows:
   .\venv\Scripts\activate
   # macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Copy the environment template:
   ```bash
   cp .env.example .env
   ```
5. *(Optional)* Add your **Gemini API Key** or **Razorpay credentials** in the active `.env` file. By default, the application runs in a Sandbox Simulation mode if keys are omitted, enabling instant offline testing!
6. Launch the FastAPI server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   The backend API documentation is viewable at: [http://localhost:8000/docs](http://localhost:8000/docs)

---

### 3. Frontend Setup
1. Open a separate terminal path in the `frontend` folder:
   ```bash
   cd ../frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Launch the Vite local dev server:
   ```bash
   npm run dev
   ```
4. Open the app in your browser: [http://localhost:5173](http://localhost:5173)

---

## 🧪 Testing Credentials (Sandbox Mode)
If you do not have live credentials, you can explore the premium plans instantly:
- **Subscriptions**: Set the **Sandbox Simulator** toggle to **ON** in the Pricing step to instantly upgrade to Pro Monthly/Yearly tiers.
- **Payments**: If Sandbox is toggled **OFF**, you can input mock credit cards in Razorpay's test framework.
- **AI Coach**: If no `GEMINI_API_KEY` is present, a high-fidelity local heuristic agent will evaluate your day, calculating accurate scores and compiling encouraging growth directions!
=======
# optimai
OptimaAI - AI-powered productivity planner and daily performance coach with task management, habit tracking, gamification, achievements, and AI-driven insights.
>>>>>>> 3429cc02c0fb30ce816c3a9472b2f9baf87ce8ec
