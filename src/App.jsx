import { useEffect, useState } from "react";
import { apiRequest } from "./api";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [isRegister, setIsRegister] = useState(false);
  const [auth, setAuth] = useState({ username: "", email: "", password: "" });
  const [workouts, setWorkouts] = useState([]);
  const [title, setTitle] = useState("");
  const [exercise, setExercise] = useState({ name: "", sets: 3, reps: 10, weight: 0 });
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
      <main style={{ maxWidth: 400, margin: "3rem auto", fontFamily: "sans-serif" }}>
        <h1>Workout Tracker</h1>
        {error && <p style={{ color: "crimson" }}>{error}</p>}
        <form onSubmit={handleAuth} style={{ display: "grid", gap: 10 }}>
          {isRegister && (
            <input
              placeholder="Username"
              value={auth.username}
              onChange={(e) => setAuth({ ...auth, username: e.target.value })}
              required
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={auth.email}
            onChange={(e) => setAuth({ ...auth, email: e.target.value })}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={auth.password}
            onChange={(e) => setAuth({ ...auth, password: e.target.value })}
            required
          />
          <button type="submit">{isRegister ? "Register" : "Login"}</button>
        </form>
        <button
          onClick={() => setIsRegister(!isRegister)}
          style={{ marginTop: 12, background: "none", border: "none", color: "#2563eb", cursor: "pointer" }}
        >
          {isRegister ? "Already have an account? Login" : "Need an account? Register"}
        </button>
      </main>
    );
  }

  return (
    <main style={{ maxWidth: 640, margin: "2rem auto", fontFamily: "sans-serif" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>My Workouts</h1>
        <button onClick={logout}>Logout</button>
      </header>
      {error && <p style={{ color: "crimson" }}>{error}</p>}

      <form onSubmit={handleAddWorkout} style={{ display: "grid", gap: 8, marginBottom: 24 }}>
        <input
          placeholder="Workout title (e.g. Push Day)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 8 }}>
          <input
            placeholder="Exercise (e.g. Bench Press)"
            value={exercise.name}
            onChange={(e) => setExercise({ ...exercise, name: e.target.value })}
            required
          />
          <input
            type="number"
            placeholder="Sets"
            value={exercise.sets}
            onChange={(e) => setExercise({ ...exercise, sets: e.target.value })}
          />
          <input
            type="number"
            placeholder="Reps"
            value={exercise.reps}
            onChange={(e) => setExercise({ ...exercise, reps: e.target.value })}
          />
          <input
            type="number"
            placeholder="Weight"
            value={exercise.weight}
            onChange={(e) => setExercise({ ...exercise, weight: e.target.value })}
          />
        </div>
        <button type="submit">Log Workout</button>
      </form>

      {workouts.map((w) => (
        <div key={w.id} style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12, marginBottom: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <strong>{w.title}</strong>
            <span>{w.date}</span>
          </div>
          <ul>
            {w.exercises.map((ex) => (
              <li key={ex.id}>
                {ex.name} — {ex.sets} × {ex.reps} ({ex.weight} kg)
              </li>
            ))}
          </ul>
          <button onClick={() => handleDelete(w.id)}>Delete</button>
        </div>
      ))}
    </main>
  );
}