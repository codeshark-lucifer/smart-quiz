// Database Migration Script
// Run this once to add last_login column to existing users table

const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "", // default in XAMPP
    database: "codeshark"
});

db.connect(err => {
    if (err) {
        console.error("❌ Failed to connect to MySQL:", err.message);
        process.exit(1);
    }
    console.log("✅ MySQL Connected");
    
    // Check if last_login column exists
    db.query(
        "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'users' AND COLUMN_NAME = 'last_login'",
        (err, results) => {
            if (err) {
                console.error("❌ Error checking schema:", err);
                db.end();
                return;
            }
            
            if (results.length > 0) {
                console.log("✅ Column 'last_login' already exists");
                checkUpdatedAtColumn();
            } else {
                console.log("📝 Adding 'last_login' column...");
                db.query(
                    "ALTER TABLE users ADD COLUMN last_login TIMESTAMP NULL DEFAULT NULL",
                    (err) => {
                        if (err) {
                            console.error("❌ Error adding last_login:", err);
                        } else {
                            console.log("✅ Added 'last_login' column");
                        }
                        checkUpdatedAtColumn();
                    }
                );
            }
        }
    );
    
    function checkUpdatedAtColumn() {
        db.query(
            "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'users' AND COLUMN_NAME = 'updated_at'",
            (err, results) => {
                if (err) {
                    console.error("❌ Error checking schema:", err);
                    db.end();
                    return;
                }
                
                if (results.length > 0) {
                    console.log("✅ Column 'updated_at' already exists");
                    finishMigration();
                } else {
                    console.log("📝 Adding 'updated_at' column...");
                    db.query(
                        "ALTER TABLE users ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP",
                        (err) => {
                            if (err) {
                                console.error("❌ Error adding updated_at:", err);
                            } else {
                                console.log("✅ Added 'updated_at' column");
                            }
                            finishMigration();
                        }
                    );
                }
            }
        );
    }
    
    function finishMigration() {
        console.log("\n📊 Users table schema:");
        db.query("DESCRIBE users", (err, results) => {
            if (err) {
                console.error("❌ Error describing table:", err);
            } else {
                console.table(results);
            }
            db.end();
            console.log("\n✅ Migration completed!");
            process.exit(0);
        });
    }
});
