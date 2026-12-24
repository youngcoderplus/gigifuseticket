const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();
const SECRET = "ggfuse_secret";


// ======================
// REGISTER
// ======================
router.post('/register', async (req, res) => {

    const { name, username, password, ticket_type } = req.body;

    db.query(
        'SELECT * FROM users WHERE username = ?',
        [username],
        async (err, results) => {

            if (err) {
                return res.status(500).json({
                    message: "Database error"
                });
            }

            if (results.length > 0) {
                return res.status(400).json({
                    message: "Username already exists"
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            const qr_code =
                "GGFUSE-" +
                Math.random()
                    .toString(36)
                    .substring(2, 10);

            db.query(

                `INSERT INTO users
                (name, username, password, ticket_type, qr_code, role, status)
                VALUES (?, ?, ?, ?, ?, ?, ?)`,

                [
                    name,
                    username,
                    hashedPassword,
                    ticket_type,
                    qr_code,
                    "user",
                    "pending"
                ],

                (err) => {

                    if (err) {
                        return res.status(500).json({
                            message: "Insert failed"
                        });
                    }

                    res.json({
                        message: "Registration successful. Waiting for admin approval."
                    });

                }

            );

        }

    );

});



// ======================
// LOGIN
// ======================
router.post('/login', (req, res) => {

    const { username, password } = req.body;

    db.query(

        'SELECT * FROM users WHERE username = ?',

        [username],

        async (err, results) => {

            if (err) {
                return res.status(500).json({
                    message: "Database error"
                });
            }

            if (results.length === 0) {

                return res.status(400).json({
                    message: "User not found"
                });

            }

            const user = results[0];

            const valid =
                await bcrypt.compare(password, user.password);

            if (!valid) {

                return res.status(400).json({
                    message: "Wrong password"
                });

            }

            // ==========================
            // ADMIN LOGIN
            // ==========================
            if (user.role === "admin") {

                const token = jwt.sign(
                    {
                        id: user.id,
                        role: user.role
                    },
                    SECRET
                );

                return res.json({
                    token,
                    role: "admin"
                });

            }

            // ==========================
            // USER STATUS CHECK
            // ==========================
            if (user.status === "pending") {

                return res.status(403).json({
                    message: "Your account is waiting for admin approval."
                });

            }

            if (user.status === "rejected") {

                return res.status(403).json({
                    message: "Your registration has been rejected."
                });

            }

            // ==========================
            // APPROVED USER
            // ==========================
            const token = jwt.sign(
                {
                    id: user.id,
                    role: user.role
                },
                SECRET
            );

            res.json({
                token,
                role: "user"
            });

        }

    );

});


module.exports = router;