const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const config = require('./config/config');

const authRoutes = require('./routes/auth');
const researchRoutes = require('./routes/research');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use(helmet());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/research', researchRoutes);
// app.use('/api/sheets', require('./routes/sheets')); // Placeholder if needed

// Health Check
app.get('/health', (req, res) => res.json({ status: 'UP' }));

// 404 Handler
app.use((req, res, next) => {
    res.status(404).json({ message: 'Route not found' });
});

// Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Server Error', error: err.message });
});

// Connect to MongoDB & Start Server
mongoose.connect(config.mongoUri)
    .then(() => {
        console.log('MongoDB Connected');
        app.listen(config.port, () => {
            console.log(`Server running on port ${config.port}`);
        });
    })
    .catch(err => {
        console.error('Database connection error:', err);
    });

module.exports = app; // For testing
