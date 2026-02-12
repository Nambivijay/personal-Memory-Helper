require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// In-memory fallback for "Mock Mode"
global.mockMode = false;
global.mockData = {
    users: [],
    memories: []
};

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
}));

// Database Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/personal_memory_helper')
    .then(() => {
        console.log('MongoDB connected');
    })
    .catch(err => {
        console.error('MongoDB connection error. Entering Mock Mode (In-Memory).');
        global.mockMode = true;
    });

// Serve Static Files from React App
app.use(express.static(path.join(__dirname, '../client/dist')));

// Import Routes
const authRoutes = require('./routes/auth');
const memoryRoutes = require('./routes/memories');

app.use('/api/auth', authRoutes);
app.use('/api/memories', memoryRoutes);

// Catch-all route to serve React's index.html
app.get(/.*/, (req, res) => {
    res.sendFile(path.join(__dirname, '../client/dist', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
