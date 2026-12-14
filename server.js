const express = require("express");
const path = require("path");
const bcrypt = require("bcryptjs");
const db = require("./database");

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ========================================
// MIDDLEWARE - AUTHORIZATION
// ========================================

function verifyItemOwnership(req, res, next) {
    const itemId = req.params.id;
    const userId = Number(req.body.user_id);

    if (!userId) {
        return res.status(400).json({
            success: false,
            message: "User ID is required."
        });
    }

    db.get(
        "SELECT id, user_id FROM items WHERE id = ?",
        [itemId],
        (err, item) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Database error."
                });
            }

            if (!item) {
                return res.status(404).json({
                    success: false,
                    message: "Item not found."
                });
            }

            if (req.method === "PUT" && item.user_id !== userId) {
                return res.status(403).json({
                    success: false,
                    message: "You can only edit your own items."
                });
            }

            if (req.method === "DELETE" && item.user_id !== userId) {
                return res.status(403).json({
                    success: false,
                    message: "You can only delete your own items."
                });
            }

            next();
        }
    );
}

// ========================================
// REGISTER
// ========================================

app.post("/api/register", (req, res) => {
    const name = req.body.name ? req.body.name.trim() : "";
    const email = req.body.email ? req.body.email.trim().toLowerCase() : "";
    const password = req.body.password || "";

    if (!name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: "Please fill in all fields."
        });
    }

    if (password.length < 6) {
        return res.status(400).json({
            success: false,
            message: "Password must be at least 6 characters."
        });
    }

    db.get(
        "SELECT id FROM users WHERE LOWER(TRIM(email)) = ?",
        [email],
        async (err, user) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Database error."
                });
            }

            if (user) {
                return res.status(409).json({
                    success: false,
                    message: "An account with this email already exists."
                });
            }

            try {
                const hashedPassword = await bcrypt.hash(password, 10);

                db.run(
                    `INSERT INTO users (name, email, password) VALUES (?, ?, ?)`,
                    [name, email, hashedPassword],
                    function (err) {
                        if (err) {
                            return res.status(500).json({
                                success: false,
                                message: "Registration failed."
                            });
                        }

                        res.status(201).json({
                            success: true,
                            message: "Account created successfully!",
                            userId: this.lastID
                        });
                    }
                );
            } catch (error) {
                res.status(500).json({
                    success: false,
                    message: "Something went wrong."
                });
            }
        }
    );
});

// ========================================
// LOGIN
// ========================================

app.post("/api/login", (req, res) => {
    const email = req.body.email ? req.body.email.trim().toLowerCase() : "";
    const password = req.body.password || "";

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Please enter your email and password."
        });
    }

    db.get(
        "SELECT * FROM users WHERE LOWER(TRIM(email)) = ?",
        [email],
        async (err, user) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Database error."
                });
            }

            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid email or password."
                });
            }

            try {
                const isHashed =
                    user.password.startsWith("$2a$") ||
                    user.password.startsWith("$2b$");

                let passwordMatch = false;

                if (isHashed) {
                    passwordMatch = await bcrypt.compare(
                        password,
                        user.password
                    );
                } else if (password === user.password) {
                    // Legacy plain-text match: upgrade to bcrypt hash immediately
                    passwordMatch = true;
                    const upgradedHash = await bcrypt.hash(password, 10);
                    db.run(
                        "UPDATE users SET email = ?, password = ? WHERE id = ?",
                        [email, upgradedHash, user.id]
                    );
                }

                if (!passwordMatch) {
                    return res.status(401).json({
                        success: false,
                        message: "Invalid email or password."
                    });
                }

                res.status(200).json({
                    success: true,
                    message: "Login successful!",
                    user: {
                        id: user.id,
                        name: user.name,
                        email: email
                    }
                });
            } catch (error) {
                res.status(500).json({
                    success: false,
                    message: "Something went wrong."
                });
            }
        }
    );
});

// ========================================
// GET ALL USERS
// ========================================

app.get("/api/users", (req, res) => {
    db.all("SELECT id, name, email FROM users", [], (err, rows) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Database error."
            });
        }

        res.json({
            success: true,
            users: rows
        });
    });
});

// ========================================
// CREATE LOST / FOUND ITEM
// ========================================

app.post("/api/items", (req, res) => {
    const {
        user_id,
        type,
        item_name,
        description,
        location,
        date_lost_found,
        contact
    } = req.body;

    if (
        !user_id ||
        !type ||
        !item_name ||
        !description ||
        !location ||
        !date_lost_found ||
        !contact
    ) {
        return res.status(400).json({
            success: false,
            message: "Please fill in all item fields."
        });
    }

    if (type !== "lost" && type !== "found") {
        return res.status(400).json({
            success: false,
            message: "Item type must be lost or found."
        });
    }

    const sql = `
        INSERT INTO items
        (user_id, type, item_name, description, location, date_lost_found, contact)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.run(
        sql,
        [
            user_id,
            type,
            item_name,
            description,
            location,
            date_lost_found,
            contact
        ],
        function (err) {
            if (err) {
                console.log("ITEM INSERT ERROR:", err);
                return res.status(500).json({
                    success: false,
                    message: "Could not create item.",
                    error: err.message
                });
            }

            res.status(201).json({
                success: true,
                message: "Item posted successfully!",
                itemId: this.lastID
            });
        }
    );
});

// ========================================
// GET ALL ITEMS
// ========================================

app.get("/api/items", (req, res) => {
    const { type, search, location } = req.query;

    let sql = `
        SELECT
            items.*,
            users.name AS owner_name
        FROM items
        LEFT JOIN users
        ON items.user_id = users.id
        WHERE 1 = 1
    `;

    const params = [];

    if (type === "lost" || type === "found") {
        sql += " AND items.type = ?";
        params.push(type);
    }

    if (search) {
        sql += `
            AND (
                items.item_name LIKE ?
                OR items.description LIKE ?
            )
        `;
        params.push(`%${search}%`, `%${search}%`);
    }

    if (location) {
        sql += " AND items.location LIKE ?";
        params.push(`%${location}%`);
    }

    sql += " ORDER BY items.id DESC";

    db.all(sql, params, (err, rows) => {
        if (err) {
            console.log("ITEM FETCH ERROR:", err);
            return res.status(500).json({
                success: false,
                message: "Could not retrieve items."
            });
        }

        res.status(200).json({
            success: true,
            items: rows
        });
    });
});

// ========================================
// GET ONE ITEM
// ========================================

app.get("/api/items/:id", (req, res) => {
    const itemId = req.params.id;

    const sql = `
        SELECT
            items.*,
            users.name AS owner_name,
            users.email AS owner_email
        FROM items
        LEFT JOIN users
        ON items.user_id = users.id
        WHERE items.id = ?
    `;

    db.get(sql, [itemId], (err, item) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Database error."
            });
        }

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found."
            });
        }

        res.status(200).json({
            success: true,
            item: item
        });
    });
});

// ========================================
// UPDATE ITEM
// ========================================

app.put("/api/items/:id", verifyItemOwnership, (req, res) => {
    const itemId = req.params.id;
    const {
        type,
        item_name,
        description,
        location,
        date_lost_found,
        contact
    } = req.body;

    if (
        !type ||
        !item_name ||
        !description ||
        !location ||
        !date_lost_found ||
        !contact
    ) {
        return res.status(400).json({
            success: false,
            message: "Please fill in all fields."
        });
    }

    const sql = `
        UPDATE items
        SET
            type = ?,
            item_name = ?,
            description = ?,
            location = ?,
            date_lost_found = ?,
            contact = ?
        WHERE id = ?
    `;

    db.run(
        sql,
        [
            type,
            item_name,
            description,
            location,
            date_lost_found,
            contact,
            itemId
        ],
        function (err) {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Could not update item."
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Item not found."
                });
            }

            res.json({
                success: true,
                message: "Item updated successfully."
            });
        }
    );
});

// ========================================
// DELETE ITEM
// ========================================

app.delete("/api/items/:id", verifyItemOwnership, (req, res) => {
    const itemId = req.params.id;

    db.run("DELETE FROM items WHERE id = ?", [itemId], function (err) {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Could not delete item."
            });
        }

        if (this.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Item not found."
            });
        }

        res.json({
            success: true,
            message: "Item deleted successfully."
        });
    });
});

// ========================================
// START SERVER
// ========================================

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Ubuntu Find server running on port ${PORT}`);
});