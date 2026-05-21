// test_db.js
const db = require('./database');

// Test connection by retrieving all tables
db.all("SELECT name FROM sqlite_master WHERE type='table';", (err, tables) => {
    if (err) {
        console.error("Database connection check failed:", err.message);
    } else {
        console.log("Database connection is healthy!");
        console.log("Available tables:", tables.map(t => t.name).join(', '));
    }
    db.close();
});
