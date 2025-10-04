const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { createServer } = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const connectDB = require('./config/database');
const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');
const pollRoutes = require('./routes/polls');
const todoRoutes = require('./routes/todos');
const messageRoutes = require('./routes/messages');
const { authenticateSocket } = require('./middleware/auth');

const app = express();
const server = createServer(app);
const io = new Server(server, {
    cors: {
        origin: process.env.NODE_ENV === 'production'
            ? ['https://your-vercel-app.vercel.app']
            : ['http://localhost:5173'],
        methods: ['GET', 'POST']
    }
});

// Connect to MongoDB
connectDB();

// Security middleware
app.use(helmet());
app.use(cors({
    origin: process.env.NODE_ENV === 'production'
        ? ['https://your-vercel-app.vercel.app']
        : ['http://localhost:5173'],
    credentials: true
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/polls', pollRoutes);
app.use('/api/todos', todoRoutes);
app.use('/api/messages', messageRoutes);

// Health check route
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'LinkUp server is running!' });
});

// Socket.io authentication middleware
io.use(authenticateSocket);

// Socket.io connection handling
io.on('connection', (socket) => {
    console.log(`User ${socket.userId} connected`);

    // Join event room
    socket.on('join_event', (eventId) => {
        socket.join(eventId);
        console.log(`User ${socket.userId} joined event ${eventId}`);
    });

    // Leave event room
    socket.on('leave_event', (eventId) => {
        socket.leave(eventId);
        console.log(`User ${socket.userId} left event ${eventId}`);
    });

    // Handle new message
    socket.on('send_message', async (data) => {
        try {
            const { eventId, text } = data;
            // The message creation logic will be handled in the routes
            // This is just for real-time emission
            socket.to(eventId).emit('new_message', {
                eventId,
                sender: socket.userId,
                text,
                timestamp: new Date()
            });
        } catch (error) {
            console.error('Socket message error:', error);
        }
    });

    // Handle poll updates
    socket.on('poll_update', (data) => {
        socket.to(data.eventId).emit('poll_update', data);
    });

    // Handle todo updates
    socket.on('todo_update', (data) => {
        socket.to(data.eventId).emit('todo_update', data);
    });

    socket.on('disconnect', () => {
        console.log(`User ${socket.userId} disconnected`);
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        message: 'Something went wrong!',
        error: process.env.NODE_ENV === 'development' ? err.message : {}
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

module.exports = { app, io };
