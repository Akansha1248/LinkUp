const express = require('express');
const { body, validationResult } = require('express-validator');
const Poll = require('../models/Poll');
const Event = require('../models/Event');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/polls/:eventId
// @desc    Create a new poll for an event
// @access  Private
router.post('/:eventId', authenticate, [
    body('question')
        .trim()
        .notEmpty()
        .withMessage('Poll question is required')
        .isLength({ max: 200 })
        .withMessage('Question cannot exceed 200 characters'),
    body('options')
        .isArray({ min: 2 })
        .withMessage('Poll must have at least 2 options'),
    body('options.*.text')
        .trim()
        .notEmpty()
        .withMessage('Option text is required')
        .isLength({ max: 100 })
        .withMessage('Option text cannot exceed 100 characters')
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
        const { question, options } = req.body;

        // Check if event exists and user is a member
        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const isMember = event.members.includes(req.user._id);
        if (!isMember) {
            return res.status(403).json({ message: 'You are not a member of this event' });
        }

        // Create poll
        const poll = new Poll({
            eventId,
            question,
            options: options.map(option => ({ text: option.text, votes: [] })),
            createdBy: req.user._id
        });

        await poll.save();
        await poll.populate('createdBy', 'username email');

        // Emit real-time update
        const { io } = require('../index');
        io.to(eventId).emit('poll_update', {
            type: 'new_poll',
            poll
        });

        res.status(201).json({
            message: 'Poll created successfully',
            poll
        });
    } catch (error) {
        console.error('Create poll error:', error);
        res.status(500).json({ message: 'Server error creating poll' });
    }
});

// @route   POST /api/polls/:pollId/vote
// @desc    Vote on a poll option
// @access  Private
router.post('/:pollId/vote', authenticate, [
    body('optionIndex')
        .isInt({ min: 0 })
        .withMessage('Valid option index is required')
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

        const { pollId } = req.params;
        const { optionIndex } = req.body;

        const poll = await Poll.findById(pollId);
        if (!poll) {
            return res.status(404).json({ message: 'Poll not found' });
        }

        // Check if event exists and user is a member
        const event = await Event.findById(poll.eventId);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const isMember = event.members.includes(req.user._id);
        if (!isMember) {
            return res.status(403).json({ message: 'You are not a member of this event' });
        }

        // Validate option index
        if (optionIndex >= poll.options.length) {
            return res.status(400).json({ message: 'Invalid option index' });
        }

        // Remove user's previous vote if any
        poll.options.forEach(option => {
            option.votes = option.votes.filter(
                vote => vote.toString() !== req.user._id.toString()
            );
        });

        // Add new vote
        poll.options[optionIndex].votes.push(req.user._id);
        await poll.save();

        await poll.populate('createdBy', 'username email');

        // Emit real-time update
        const { io } = require('../index');
        io.to(poll.eventId.toString()).emit('poll_update', {
            type: 'vote_update',
            poll
        });

        res.json({
            message: 'Vote recorded successfully',
            poll
        });
    } catch (error) {
        console.error('Vote poll error:', error);
        res.status(500).json({ message: 'Server error recording vote' });
    }
});

// @route   GET /api/polls/:eventId
// @desc    Get all polls for an event
// @access  Private
router.get('/:eventId', authenticate, async (req, res) => {
    try {
        const { eventId } = req.params;

        // Check if event exists and user is a member
        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const isMember = event.members.includes(req.user._id);
        if (!isMember) {
            return res.status(403).json({ message: 'You are not a member of this event' });
        }

        const polls = await Poll.find({ eventId })
            .populate('createdBy', 'username email')
            .sort({ createdAt: -1 });

        res.json({ polls });
    } catch (error) {
        console.error('Get polls error:', error);
        res.status(500).json({ message: 'Server error fetching polls' });
    }
});

module.exports = router;
