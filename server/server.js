const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const authRoutes = require('./routes/auth');
const ticketRoutes = require('./routes/ticket');
const adminRoutes = require('./routes/admin');

const app = express();

app.use(cors());
app.use(bodyParser.json());
//app.use(express.static('public'));
app.use(express.static(path.join(__dirname, '../public')));

app.use('/api/auth', authRoutes); 
app.use('/api/ticket', ticketRoutes);
app.use('/api/admin', adminRoutes);

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});