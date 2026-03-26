import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "StudyPro Server is running" });
  });

  // In-memory store for demo persistence
  let userStats = {
    todayMinutes: 145,
    targetMinutes: 180,
    streak: 12,
    coins: 450,
    level: 8,
    subjects: [
      { id: "1", title: "Quantum Physics", minutes: 45, color: "#8B5CF6" },
      { id: "2", title: "Advanced Calculus", minutes: 60, color: "#F59E0B" },
      { id: "3", title: "Organic Chemistry", minutes: 40, color: "#10B981" },
    ],
    recentSessions: [
      { id: "101", subject: "Advanced Calculus", duration: 60, date: new Date(Date.now() - 86400000).toISOString(), coins: 120 },
      { id: "102", subject: "Quantum Physics", duration: 45, date: new Date(Date.now() - 43200000).toISOString(), coins: 90 },
      { id: "103", subject: "Organic Chemistry", duration: 40, date: new Date(Date.now() - 172800000).toISOString(), coins: 80 },
    ],
    analytics: [
      { day: 'Mon', minutes: 120 },
      { day: 'Tue', minutes: 150 },
      { day: 'Wed', minutes: 90 },
      { day: 'Thu', minutes: 180 },
      { day: 'Fri', minutes: 145 },
      { day: 'Sat', minutes: 60 },
      { day: 'Sun', minutes: 30 },
    ]
  };

  app.get("/api/stats", (req, res) => {
    res.json(userStats);
  });

  app.post("/api/sessions", express.json(), (req, res) => {
    const session = req.body;
    userStats.recentSessions = [session, ...userStats.recentSessions].slice(0, 10);
    userStats.todayMinutes += session.duration;
    userStats.coins += session.coins;
    
    // Update subject minutes
    const subject = userStats.subjects.find(s => s.title === session.subject);
    if (subject) {
      subject.minutes += session.duration;
    }
    
    res.status(201).json({ status: "success", stats: userStats });
  });

  app.post("/api/subjects", express.json(), (req, res) => {
    const newSubject = {
      id: Date.now().toString(),
      ...req.body,
      minutes: 0
    };
    userStats.subjects.push(newSubject);
    res.status(201).json(newSubject);
  });

  app.patch("/api/settings", express.json(), (req, res) => {
    userStats = { ...userStats, ...req.body };
    res.json(userStats);
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`StudyPro running at http://localhost:${PORT}`);
  });
}

startServer();
