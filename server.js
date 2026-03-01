const express = require("express");
const http = require("http");
const mysql = require("mysql2");
const cors = require("cors");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*"
    }
});

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// MySQL Connection
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Alien@0829",
    database: "event_sync"
});

db.connect(err => {
    if (err) throw err;
    console.log("MySQL Connected...");
});

// Get all events
app.get("/events", (req, res) => {
    db.query("SELECT * FROM events ORDER BY created_at DESC", 
    (err, result) => {
        if (err) throw err;
        res.json(result);
    });
});

// Add event
app.post("/events", (req, res) => {
    const { title, description } = req.body;

    db.query(
        "INSERT INTO events (title, description) VALUES (?, ?)",
        [title, description],
        (err, result) => {
            if (err) throw err;

            const newEvent = {
                id: result.insertId,
                title,
                description
            };

            io.emit("new_event", newEvent); // Real-time sync
            res.json(newEvent);
        }
    );
});

// Socket connection
io.on("connection", socket => {
    console.log("User connected");
});

server.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});