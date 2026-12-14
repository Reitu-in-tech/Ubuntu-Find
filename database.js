const fs = require("fs");
const path = require("path");
const initSqlJs = require("sql.js");

const dbPath = path.join(__dirname, "database.db");
let rawDb = null;
const queue = [];
let isReady = false;

function persist() {
  if (!rawDb) return;
  const data = rawDb.export();
  fs.writeFileSync(dbPath, Buffer.from(data));
}

function runTask(fn) {
  if (isReady) {
    fn();
  } else {
    queue.push(fn);
  }
}

initSqlJs().then((SQL) => {
  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    rawDb = new SQL.Database(fileBuffer);
  } else {
    rawDb = new SQL.Database();
  }

  rawDb.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL
    )
  `);

  rawDb.run(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      item_name TEXT NOT NULL,
      description TEXT NOT NULL,
      location TEXT NOT NULL,
      date_lost_found TEXT NOT NULL,
      contact TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  persist();
  isReady = true;
  console.log("✅ SQLite (sql.js) database connected and tables ready");

  while (queue.length > 0) {
    const next = queue.shift();
    next();
  }
});

const db = {
  serialize(cb) {
    runTask(() => {
      if (cb) cb();
    });
  },

  run(sql, params = [], callback) {
    if (typeof params === "function") {
      callback = params;
      params = [];
    }
    runTask(() => {
      try {
        rawDb.run(sql, params);
        const changes = rawDb.getRowsModified();
        const idRes = rawDb.exec("SELECT last_insert_rowid() AS id");
        const lastID =
          idRes.length > 0 && idRes[0].values.length > 0
            ? idRes[0].values[0][0]
            : 0;
        persist();
        if (callback) callback.call({ lastID, changes }, null);
      } catch (err) {
        if (callback) callback(err);
      }
    });
  },

  get(sql, params = [], callback) {
    if (typeof params === "function") {
      callback = params;
      params = [];
    }
    runTask(() => {
      try {
        const stmt = rawDb.prepare(sql);
        stmt.bind(params);
        let row = undefined;
        if (stmt.step()) {
          row = stmt.getAsObject();
        }
        stmt.free();
        if (callback) callback(null, row);
      } catch (err) {
        if (callback) callback(err);
      }
    });
  },

  all(sql, params = [], callback) {
    if (typeof params === "function") {
      callback = params;
      params = [];
    }
    runTask(() => {
      try {
        const stmt = rawDb.prepare(sql);
        stmt.bind(params);
        const rows = [];
        while (stmt.step()) {
          rows.push(stmt.getAsObject());
        }
        stmt.free();
        if (callback) callback(null, rows);
      } catch (err) {
        if (callback) callback(err);
      }
    });
  }
};

module.exports = db;