const mongoose = require('mongoose');

const pollSchema = new mongoose.Schema({
    eventId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event',
        required: true
    },
    question: {
        type: String,
        required: [true, 'Poll question is required'],
        trim: true,
        maxlength: [200, 'Question cannot exceed 200 characters']
    },
    options: [{
        text: {
            type: String,
            required: true,
            trim: true,
            maxlength: [100, 'Option text cannot exceed 100 characters']
        },
        votes: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }]
    }],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Ensure at least 2 options
pollSchema.pre('save', function (next) {
    if (this.options.length < 2) {
        return next(new Error('Poll must have at least 2 options'));
    }
    next();
});

module.exports = mongoose.model('Poll', pollSchema);
