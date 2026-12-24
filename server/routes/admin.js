const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();
const SECRET = "ggfuse_secret";


// ===============================
// MIDDLEWARE - VERIFY ADMIN
// ===============================
function verifyAdmin(req, res, next) {

    const token = req.headers.authorization;

    if (!token) {
        return res.status(401).json({
            message: "No token provided"
        });
    }

    try {

        const decoded = jwt.verify(token, SECRET);

        db.query(
            'SELECT * FROM users WHERE id = ?',
            [decoded.id],
            (err, results) => {

                if (err) {
                    return res.status(500).json({
                        message: "Database error"
                    });
                }

                if (results.length === 0) {
                    return res.status(404).json({
                        message: "Admin not found"
                    });
                }

                const user = results[0];

                if (user.role !== "admin") {
                    return res.status(403).json({
                        message: "Access denied"
                    });
                }

                req.admin = user;

                next();

            }
        );

    } catch {

        return res.status(401).json({
            message: "Invalid token"
        });

    }

}



// ===============================
// GET ALL PENDING USERS
// ===============================
router.get('/pending', verifyAdmin, (req, res) => {

    db.query(

        `SELECT
            id,
            name,
            username,
            ticket_type,
            status
        FROM users
        WHERE status='pending'
        AND role='user'`,

        (err, results) => {

            if (err) {
                return res.status(500).json({
                    message: "Database error"
                });
            }

            res.json(results);

        }

    );

});



// ===============================
// APPROVE USER
// ===============================
router.post('/approve/:id', verifyAdmin, (req, res) => {

    const id = req.params.id;

    db.query(

        `UPDATE users
        SET status='approved'
        WHERE id=?`,

        [id],

        (err) => {

            if (err) {
                return res.status(500).json({
                    message: "Database error"
                });
            }

            res.json({
                message: "User approved"
            });

        }

    );

});



// ===============================
// REJECT USER
// ===============================
router.post('/reject/:id', verifyAdmin, (req, res) => {

    const id = req.params.id;

    db.query(

        `UPDATE users
        SET status='rejected'
        WHERE id=?`,

        [id],

        (err) => {

            if (err) {
                return res.status(500).json({
                    message: "Database error"
                });
            }

            res.json({
                message: "User rejected"
            });

        }

    );

});



module.exports = router;