const express = require('express');
const { body, validationResult } = require('express-validator');
const Todo = require('../models/Todo');
const Event = require('../models/Event');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/todos/:eventId
// @desc    Create a new todo for an event
// @access  Private
router.post('/:eventId', authenticate, [
    body('task')
        .trim()
        .notEmpty()
        .withMessage('Task description is required')
        .isLength({ max: 200 })
        .withMessage('Task cannot exceed 200 characters')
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
        const { task } = req.body;

        // Check if event exists and user is a member
        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const isMember = event.members.includes(req.user._id);
        if (!isMember) {
            return res.status(403).json({ message: 'You are not a member of this event' });
        }

        // Create todo
        const todo = new Todo({
            eventId,
            task,
            createdBy: req.user._id
        });

        await todo.save();
        await todo.populate('createdBy', 'username email');

        // Emit real-time update
        const { io } = require('../index');
        io.to(eventId).emit('todo_update', {
            type: 'new_todo',
            todo
        });

        res.status(201).json({
            message: 'Todo created successfully',
            todo
        });
    } catch (error) {
        console.error('Create todo error:', error);
        res.status(500).json({ message: 'Server error creating todo' });
    }
});

// @route   PUT /api/todos/:todoId
// @desc    Toggle todo completion status
// @access  Private
router.put('/:todoId', authenticate, async (req, res) => {
    try {
        const { todoId } = req.params;

        const todo = await Todo.findById(todoId);
        if (!todo) {
            return res.status(404).json({ message: 'Todo not found' });
        }

        // Check if event exists and user is a member
        const event = await Event.findById(todo.eventId);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const isMember = event.members.includes(req.user._id);
        if (!isMember) {
            return res.status(403).json({ message: 'You are not a member of this event' });
        }

        // Toggle completion status
        todo.completed = !todo.completed;
        todo.completedBy = todo.completed ? req.user._id : null;
        await todo.save();

        await todo.populate('createdBy', 'username email');
        await todo.populate('completedBy', 'username email');

        // Emit real-time update
        const { io } = require('../index');
        io.to(todo.eventId.toString()).emit('todo_update', {
            type: 'todo_toggle',
            todo
        });

        res.json({
            message: `Todo ${todo.completed ? 'completed' : 'uncompleted'} successfully`,
            todo
        });
    } catch (error) {
        console.error('Toggle todo error:', error);
        res.status(500).json({ message: 'Server error updating todo' });
    }
});

// @route   GET /api/todos/:eventId
// @desc    Get all todos for an event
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

        const todos = await Todo.find({ eventId })
            .populate('createdBy', 'username email')
            .populate('completedBy', 'username email')
            .sort({ createdAt: -1 });

        res.json({ todos });
    } catch (error) {
        console.error('Get todos error:', error);
        res.status(500).json({ message: 'Server error fetching todos' });
    }
});

// @route   DELETE /api/todos/:todoId
// @desc    Delete a todo
// @access  Private
router.delete('/:todoId', authenticate, async (req, res) => {
    try {
        const { todoId } = req.params;

        const todo = await Todo.findById(todoId);
        if (!todo) {
            return res.status(404).json({ message: 'Todo not found' });
        }

        // Check if event exists and user is a member
        const event = await Event.findById(todo.eventId);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const isMember = event.members.includes(req.user._id);
        if (!isMember) {
            return res.status(403).json({ message: 'You are not a member of this event' });
        }

        // Check if user is the creator or event creator
        const canDelete = todo.createdBy.toString() === req.user._id.toString() ||
            event.createdBy.toString() === req.user._id.toString();

        if (!canDelete) {
            return res.status(403).json({ message: 'You can only delete your own todos' });
        }

        await Todo.findByIdAndDelete(todoId);

        // Emit real-time update
        const { io } = require('../index');
        io.to(todo.eventId.toString()).emit('todo_update', {
            type: 'todo_deleted',
            todoId
        });

        res.json({ message: 'Todo deleted successfully' });
    } catch (error) {
        console.error('Delete todo error:', error);
        res.status(500).json({ message: 'Server error deleting todo' });
    }
});

module.exports = router;
