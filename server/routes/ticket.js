const express = require('express');
const db = require('../db');
const QRCode = require('qrcode');
const jwt = require('jsonwebtoken');

const router = express.Router();
const SECRET = "ggfuse_secret";

// GET USER TICKET
router.get('/me', (req, res) => {
    const token = req.headers.authorization;

    if (!token) return res.status(401).json({ message: "No token" });

    const decoded = jwt.verify(token, SECRET);

    db.query('SELECT * FROM users WHERE id = ?', [decoded.id], async (err, results) => {
        const user = results[0];

        const qrImage = await QRCode.toDataURL(user.qr_code);

        res.json({
            name: user.name,
            ticket_type: user.ticket_type,
            qr: qrImage
        });
    });
});

// SCAN QR
router.post('/scan', (req, res) => {
    const { qr_code } = req.body;

    db.query('SELECT * FROM users WHERE qr_code = ?', [qr_code], (err, results) => {
        if (results.length === 0) {
            return res.json({ status: "invalid" });
        }

        const user = results[0];

        if (user.is_used) {
            return res.json({ status: "already_used" });
        }

        db.query('UPDATE users SET is_used = 1 WHERE id = ?', [user.id]);

        res.json({ status: "success", name: user.name });
    });
});

module.exports = router;