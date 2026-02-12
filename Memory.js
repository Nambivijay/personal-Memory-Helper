const mongoose = require('mongoose');

const memorySchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    description: { type: String },
    dateTime: { type: Date, required: true },
    category: {
        type: String,
        enum: ['Personal', 'Study', 'Work', 'Health'],
        default: 'Personal'
    },
    priority: {
        type: String,
        enum: ['High', 'Medium', 'Low'],
        default: 'Medium'
    },
    emotion: {
        type: String,
        enum: ['Happy 😄', 'Important ⚠️', 'Urgent 🔥'],
        default: 'Happy 😄'
    },
    isPrivate: { type: Boolean, default: false },
    isCompleted: { type: Boolean, default: false },
    reminderSent: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Memory', memorySchema);
