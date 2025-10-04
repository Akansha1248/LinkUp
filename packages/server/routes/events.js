const express = require('express');
const { body, validationResult } = require('express-validator');
const Event = require('../models/Event');
const User = require('../models/User');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/events
// @desc    Create a new event
// @access  Private
router.post('/', authenticate, [
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Event title is required')
        .isLength({ max: 100 })
        .withMessage('Title cannot exceed 100 characters'),
    body('description')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Description cannot exceed 500 characters')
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

        const { title, description } = req.body;

        const event = new Event({
            title,
            description,
            createdBy: req.user._id
        });

        await event.save();
        await event.populate('createdBy', 'username email');
        await event.populate('members', 'username email');

        res.status(201).json({
            message: 'Event created successfully',
            event
        });
    } catch (error) {
        console.error('Create event error:', error);
        res.status(500).json({ message: 'Server error creating event' });
    }
});

// @route   GET /api/events/:uniqueUrl
// @desc    Get event details by unique URL
// @access  Private
router.get('/:uniqueUrl', authenticate, async (req, res) => {
    try {
        const { uniqueUrl } = req.params;

        const event = await Event.findOne({ uniqueUrl })
            .populate('createdBy', 'username email')
            .populate('members', 'username email');

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Check if user is a member of the event
        const isMember = event.members.some(
            member => member._id.toString() === req.user._id.toString()
        );

        if (!isMember) {
            return res.status(403).json({
                message: 'You are not a member of this event',
                eventTitle: event.title,
                canJoin: true
            });
        }

        res.json({ event });
    } catch (error) {
        console.error('Get event error:', error);
        res.status(500).json({ message: 'Server error fetching event' });
    }
});

// @route   POST /api/events/:uniqueUrl/join
// @desc    Join an event
// @access  Private
router.post('/:uniqueUrl/join', authenticate, async (req, res) => {
    try {
        const { uniqueUrl } = req.params;

        const event = await Event.findOne({ uniqueUrl });

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Check if user is already a member
        const isMember = event.members.includes(req.user._id);

        if (isMember) {
            return res.status(400).json({ message: 'You are already a member of this event' });
        }

        // Add user to members
        event.members.push(req.user._id);
        await event.save();

        await event.populate('createdBy', 'username email');
        await event.populate('members', 'username email');

        res.json({
            message: 'Successfully joined event',
            event
        });
    } catch (error) {
        console.error('Join event error:', error);
        res.status(500).json({ message: 'Server error joining event' });
    }
});

// @route   GET /api/events
// @desc    Get user's events
// @access  Private
router.get('/', authenticate, async (req, res) => {
    try {
        const events = await Event.find({
            members: req.user._id
        })
            .populate('createdBy', 'username email')
            .populate('members', 'username email')
            .sort({ createdAt: -1 });

        res.json({ events });
    } catch (error) {
        console.error('Get user events error:', error);
        res.status(500).json({ message: 'Server error fetching events' });
    }
});

module.exports = router;
