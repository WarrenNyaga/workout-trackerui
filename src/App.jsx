import { useEffect, useState } from "react";
import { apiRequest } from "./api";
import "./App.css";

function getWeeklyStats(workouts) {
  const cutoff = new Date();
  cutoff.setHours(0, 0, 0, 0);
  cutoff.setDate(cutoff.getDate() - 6);

  const weekly = workouts.filter(
    (w) => new Date(`${w.date}T00:00:00`) >= cutoff
  );

  const exercises = weekly.reduce((sum, w) => sum + w.exercises.length, 0);
  const volume = weekly.reduce(
    (sum, w) =>
      sum +
      w.exercises.reduce(
        (exSum, ex) => exSum + ex.sets * ex.reps * ex.weight,
        0
      ),
    0
  );

  return { count: weekly.length, exercises, volume: Math.round(volume) };
}

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [isRegister, setIsRegister] = useState(false);
  const [auth, setAuth] = useState({ username: "", email: "", password: "" });
  const [workouts, setWorkouts] = useState([]);
  const [title, setTitle] = useState("");
  const [exercise, setExercise] = useState({
    name: "",
    sets: 3,
    reps: 10,
    weight: 0,
  });
  const [error, setError] = useState("");

  async function loadWorkouts() {
    try {
      const data = await apiRequest("/api/workouts");
      setWorkouts(data);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    if (token) loadWorkouts();
  }, [token]);

  async function handleAuth(e) {
    e.preventDefault();
    setError("");
    try {
      const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
      const payload = isRegister
        ? auth
        : { email: auth.email, password: auth.password };
      const data = await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      localStorage.setItem("token", data.token);
      setToken(data.token);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddWorkout(e) {
    e.preventDefault();
    setError("");
    try {
      await apiRequest("/api/workouts", {
        method: "POST",
        body: JSON.stringify({
          title,
          exercises: [
            {
              name: exercise.name,
              sets: Number(exercise.sets),
              reps: Number(exercise.reps),
              weight: Number(exercise.weight),
            },
          ],
        }),
      });
      setTitle("");
      setExercise({ name: "", sets: 3, reps: 10, weight: 0 });
      loadWorkouts();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    await apiRequest(`/api/workouts/${id}`, { method: "DELETE" });
    setWorkouts((prev) => prev.filter((w) => w.id !== id));
  }

  function logout() {
    localStorage.removeItem("token");
    setToken("");
    setWorkouts([]);
  }

  if (!token) {
    return (
      <div className="auth-shell">
        <div className="auth-card">
          <h1>Workout Tracker</h1>
          <p className="subtitle">
            {isRegister
              ? "Create an account to start logging sessions."
              : "Sign in to view your workouts and weekly stats."}
          </p>
          {error && <div className="error-banner">{error}</div>}
          <form onSubmit={handleAuth} className="form-stack">
            {isRegister && (
              <div className="field">
                <label>Username</label>
                <input
                  placeholder="warren"
                  value={auth.username}
                  onChange={(e) =>
                    setAuth({ ...auth, username: e.target.value })
                  }
                  required
                />
              </div>
            )}
            <div className="field">
              <label>Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={auth.email}
                onChange={(e) => setAuth({ ...auth, email: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label>Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={auth.password}
                onChange={(e) => setAuth({ ...auth, password: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn-primary">
              {isRegister ? "Create Account" : "Sign In"}
            </button>
          </form>
          <button
            type="button"
            className="btn-link"
            onClick={() => setIsRegister(!isRegister)}
          >
            {isRegister
              ? "Already have an account? Sign in"
              : "Need an account? Register"}
          </button>
        </div>
      </div>
    );
  }

  const weeklyStats = getWeeklyStats(workouts);

  return (
    <main className="container">
      <header className="topbar">
        <div>
          <h1>My Workouts</h1>
          <p className="topbar-sub">Last 7 days overview &amp; session log</p>
        </div>
        <button className="btn-ghost" onClick={logout}>
          Logout
        </button>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <section className="stats-grid" aria-label="Weekly stats">
        <div className="stat-card">
          <div className="stat-label">Workouts (7d)</div>
          <div className="stat-value">{weeklyStats.count}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Exercises (7d)</div>
          <div className="stat-value">{weeklyStats.exercises}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Volume (kg)</div>
          <div className="stat-value">
            {weeklyStats.volume.toLocaleString()}
          </div>
        </div>
      </section>

      <section className="panel">
        <h2>Log a Workout</h2>
        <form onSubmit={handleAddWorkout} className="form-stack">
          <div className="field">
            <label>Workout Title</label>
            <input
              placeholder="e.g. Push Day"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="exercise-row">
            <div className="field">
              <label>Exercise</label>
              <input
                placeholder="e.g. Bench Press"
                value={exercise.name}
                onChange={(e) =>
                  setExercise({ ...exercise, name: e.target.value })
                }
                required
              />
            </div>
            <div className="field">
              <label>Sets</label>
              <input
                type="number"
                min="1"
                value={exercise.sets}
                onChange={(e) =>
                  setExercise({ ...exercise, sets: e.target.value })
                }
              />
            </div>
            <div className="field">
              <label>Reps</label>
              <input
                type="number"
                min="1"
                value={exercise.reps}
                onChange={(e) =>
                  setExercise({ ...exercise, reps: e.target.value })
                }
              />
            </div>
            <div className="field">
              <label>Weight (kg)</label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={exercise.weight}
                onChange={(e) =>
                  setExercise({ ...exercise, weight: e.target.value })
                }
              />
            </div>
          </div>
          <button type="submit" className="btn-primary">
            + Log Workout
          </button>
        </form>
      </section>

      <section>
        <h2 className="section-heading">Session History</h2>
        {workouts.length === 0 ? (
          <div className="empty-state">
            No workouts logged yet. Add your first session above!
          </div>
        ) : (
          workouts.map((w) => {
            const sessionVolume = Math.round(
              w.exercises.reduce(
                (sum, ex) => sum + ex.sets * ex.reps * ex.weight,
                0
              )
            );
            return (
              <article key={w.id} className="workout-card">
                <div className="workout-header">
                  <span className="workout-title">{w.title}</span>
                  <span className="date-badge">{w.date}</span>
                </div>
                <ul className="exercise-list">
                  {w.exercises.map((ex) => (
                    <li key={ex.id}>
                      <span>{ex.name}</span>
                      <span className="exercise-meta">
                        {ex.sets} × {ex.reps} · {ex.weight} kg
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="workout-footer">
                  <span className="volume-tag">
                    Session volume: {sessionVolume.toLocaleString()} kg
                  </span>
                  <button
                    className="btn-danger"
                    onClick={() => handleDelete(w.id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            );
          })
        )}
      </section>
    </main>
  );
}
