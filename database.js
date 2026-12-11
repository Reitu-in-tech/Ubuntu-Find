const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./database.db");


// ========================================
// USERS TABLE
// ========================================

db.run(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL
    )
`);


// ========================================
// ITEMS TABLE
// ========================================

db.run(`
    CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,

        user_id INTEGER NOT NULL,

        type TEXT NOT NULL,

        item_name TEXT NOT NULL,

        description TEXT NOT NULL,

        location TEXT NOT NULL,

        date_lost_found TEXT NOT NULL,

        contact TEXT NOT NULL,

        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (user_id)
        REFERENCES users(id)
    )
`);


console.log("✅ SQLite database connected");
console.log("✅ Users table ready");
console.log("✅ Items table ready");


module.exports = db;