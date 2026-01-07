const sqlite3 = require('sqlite3').verbose()
const db = new sqlite3.Database('./inventory.db')

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER,
      photo TEXT,
      object_name TEXT,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  db.run(`
    INSERT OR IGNORE INTO projects (id, name)
    VALUES (1, 'Smither Home')
  `)





})

module.exports = db
