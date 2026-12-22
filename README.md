# Workout Tracker UI
(https://github.com/WarrenNyaga/flask-workout-backend/actions/workflows/test.yml/badge.svg).
A clean, dark-themed React + Vite frontend for logging workouts, tracking exercises, and viewing weekly training stats—connected to a Flask + JWT backend API.

**Live Demo:** [workout-trackerui.vercel.app](https://workout-trackerui.vercel.app)  
**Backend Repo:** [flask-workout-backend](https://github.com/WarrenNyaga/flask-workout-backend)
## Preview
<img width="960" height="540" alt="image" src="https://github.com/user-attachments/assets/ce0fd43e-4259-4629-9098-29308c522ba2" />

## Features
- **Authentication:** User registration and login with JWT tokens stored in `localStorage`
- **Workout Logging:** Add exercises with sets, reps, and weight (kg)
- **Weekly Stats:** 7-day overview showing total workouts and volume lifted
- **Workout History:** Review logged sessions and delete entries

## Tech Stack
- **Frontend:** React, Vite, custom dark-theme CSS
- **Backend:** Python, Flask, SQLAlchemy, JWT Auth (hosted on Render)
- **Deployment:** Vercel (frontend) + Render (API)

## Run Locally

1. Clone the repository:
   ```bash
   git clone [https://github.com/WarrenNyaga/workout-trackerui.git](https://github.com/WarrenNyaga/workout-trackerui.git)
   cd workout-trackerui
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the project root:
   ```env
   VITE_API_URL=[https://flask-workout-backend.onrender.com](https://flask-workout-backend.onrender.com)
   ```
   *(Or point it to your local Flask server while developing.)*

4. Start the dev server:
   ```bash
   npm run dev
   ```

> **Note:** The backend runs on Render's free tier, so the very first request after inactivity may take 30–60 seconds to wake up.
