const express = require("express");
const multer = require("multer");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");
const cors = require("cors");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());


const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });


const db = new sqlite3.Database("./database.db", (err) => {
  if (err) console.error("DB Error:", err);
  else console.log("Connected to SQLite DB");
});


db.run(`
  CREATE TABLE IF NOT EXISTS recordings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT,
    filepath TEXT,
    size INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`);


app.post("/upload", upload.single("file"), (req, res) => {
  const { filename, path: filepath, size } = req.file;

  db.run(
    "INSERT INTO recordings (filename, filepath, size) VALUES (?, ?, ?)",
    [filename, filepath, size],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({
        success: true,
        id: this.lastID,
        filename,
        filepath,
        size
      });
    }
  );
});

app.get("/recordings", (req, res) => {
  db.all("SELECT * FROM recordings", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get("/recordings/:id", (req, res) => {
  const id = req.params.id;
  db.get("SELECT * FROM recordings WHERE id = ?", [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: "Not found" });

    const filepath = path.resolve(row.filepath);
    res.sendFile(filepath);
  });
});

app.listen(PORT, () => {
  console.log(`running on http://localhost:${PORT}`);
});
