const express = require("express");
const db = require("./database");

const app = express();
app.use(express.json());
app.use(express.static("public"));

/* ================= HOME ================= */
app.get("/", (req, res) => {
  res.send("Lost & Found API Running 🚀");
});

/* ================= REGISTER ================= */
app.post("/api/register", (req, res) => {
  const { name, email, password } = req.body;

  db.run(
    "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
    [name, email, password],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json({ message: "User created", id: this.lastID });
    }
  );
});

/* ================= LOGIN ================= */
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  db.get(
    "SELECT * FROM users WHERE email = ? AND password = ?",
    [email, password],
    (err, user) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      res.json({ message: "Login successful", user });
    }
  );
});

/* ================= LOST ITEM ================= */
app.post("/api/lost", (req, res) => {
  const { title, description, location, contact } = req.body;

  db.run(
    "INSERT INTO lost_items (title, description, location, contact) VALUES (?, ?, ?, ?)",
    [title, description, location, contact],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });

      res.json({ message: "Lost item posted", id: this.lastID });
    }
  );
});

/* ================= FOUND ITEM ================= */
app.post("/api/found", (req, res) => {
  const { title, description, location, contact } = req.body;

  db.run(
    "INSERT INTO found_items (title, description, location, contact) VALUES (?, ?, ?, ?)",
    [title, description, location, contact],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });

      res.json({ message: "Found item posted", id: this.lastID });
    }
  );
});

/* ================= GET ALL DATA ================= */
app.get("/api/lost", (req, res) => {
  db.all("SELECT * FROM lost_items", [], (err, rows) => {
    res.json(rows);
  });
});

app.get("/api/found", (req, res) => {
  db.all("SELECT * FROM found_items", [], (err, rows) => {
    res.json(rows);
  });
});

/* ================= SEARCH ================= */
app.get("/api/search", (req, res) => {
  const q = req.query.q;

  db.all(
    `SELECT * FROM lost_items WHERE title LIKE ? 
     UNION 
     SELECT * FROM found_items WHERE title LIKE ?`,
    [`%${q}%`, `%${q}%`],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });

      res.json(rows);
    }
  );
});

/* ================= SERVER ================= */
app.listen(5000, () => {
  console.log("🚀 Backend fully running on port 5000");
});