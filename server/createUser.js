const db = require('./db');
const bcrypt = require('bcryptjs');

const name = "John Doe";
const username = "johndoe";
const password = "john123";
const ticket_type = "VIP";

const qr_code = "GGFUSE-" + Math.random().toString(36).substring(2, 10);

const hashed = bcrypt.hashSync(password, 10);

db.query(
    'INSERT INTO users (name, username, password, ticket_type, qr_code) VALUES (?, ?, ?, ?, ?)',
    [name, username, hashed, ticket_type, qr_code],
    (err) => {
        if (err) throw err;
        console.log("User created");
        process.exit();
    }
);