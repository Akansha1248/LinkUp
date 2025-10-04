const express = require('express');
const { body, validationResult } = require('express-validator');
const Message = require('../models/Message');
const Event = require('../models/Event');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/messages/:eventId
// @desc    Send a message to event chat
// @access  Private
router.post('/:eventId', authenticate, [
    body('text')
        .trim()
        .notEmpty()
        .withMessage('Message text is required')
        .isLength({ max: 1000 })
        .withMessage('Message cannot exceed 1000 characters')
], async (req, res) => {
    try {
        // Check for validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const { eventId } = req.params;
        const { text } = req.body;

        // Check if event exists and user is a member
        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const isMember = event.members.includes(req.user._id);
        if (!isMember) {
            return res.status(403).json({ message: 'You are not a member of this event' });
        }

        // Create message
        const message = new Message({
            eventId,
            sender: req.user._id,
            text
        });

        await message.save();
        await message.populate('sender', 'username email');

        // Emit real-time update
        const { io } = require('../index');
        io.to(eventId).emit('new_message', message);

        res.status(201).json({
            message: 'Message sent successfully',
            data: message
        });
    } catch (error) {
        console.error('Send message error:', error);
        res.status(500).json({ message: 'Server error sending message' });
    }
});

// @route   GET /api/messages/:eventId
// @desc    Get all messages for an event
// @access  Private
router.get('/:eventId', authenticate, async (req, res) => {
    try {
        const { eventId } = req.params;
        const { page = 1, limit = 50 } = req.query;

        // Check if event exists and user is a member
        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const isMember = event.members.includes(req.user._id);
        if (!isMember) {
            return res.status(403).json({ message: 'You are not a member of this event' });
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const messages = await Message.find({ eventId })
            .populate('sender', 'username email')
            .sort({ timestamp: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const totalMessages = await Message.countDocuments({ eventId });
        const totalPages = Math.ceil(totalMessages / parseInt(limit));

        res.json({
            messages: messages.reverse(), // Reverse to show oldest first
            pagination: {
                currentPage: parseInt(page),
                totalPages,
                totalMessages,
                hasNextPage: parseInt(page) < totalPages,
                hasPrevPage: parseInt(page) > 1
            }
        });
    } catch (error) {
        console.error('Get messages error:', error);
        res.status(500).json({ message: 'Server error fetching messages' });
    }
});

module.exports = router;
