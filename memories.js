const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Memory = require('../models/Memory');

// Get all memories for logged in user
router.get('/', auth, async (req, res) => {
    try {
        if (global.mockMode) {
            console.log(`[MOCK] Fetching memories for user ${req.user.id}. Count: ${global.mockData.memories.length}`);
            const memories = global.mockData.memories.filter(m => m.userId === req.user.id);
            return res.json(memories);
        }
        const memories = await Memory.find({ userId: req.user.id }).sort({ dateTime: 1 });
        res.json(memories);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Create a new memory
router.post('/', auth, async (req, res) => {
    try {
        const { title, description, dateTime, category, priority, emotion, isPrivate } = req.body;

        if (global.mockMode) {
            const newMemory = {
                _id: Date.now().toString(),
                userId: req.user.id,
                title,
                description,
                dateTime,
                category,
                priority,
                emotion,
                isPrivate,
                isCompleted: false,
                createdAt: new Date().toISOString()
            };
            global.mockData.memories.push(newMemory);
            console.log(`[MOCK] Created new memory: ${title} (ID: ${newMemory._id})`);
            return res.status(201).json(newMemory);
        }

        const newMemory = new Memory({
            userId: req.user.id,
            title,
            description,
            dateTime,
            category,
            priority,
            emotion,
            isPrivate
        });

        await newMemory.save();
        res.status(201).json(newMemory);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// Update a memory
router.put('/:id', auth, async (req, res) => {
    try {
        if (global.mockMode) {
            const index = global.mockData.memories.findIndex(m => m._id === req.params.id && m.userId === req.user.id);
            if (index === -1) return res.status(404).json({ message: 'Memory not found' });

            global.mockData.memories[index] = { ...global.mockData.memories[index], ...req.body };
            return res.json(global.mockData.memories[index]);
        }
        const memory = await Memory.findOne({ _id: req.params.id, userId: req.user.id });
        if (!memory) return res.status(404).json({ message: 'Memory not found' });

        Object.assign(memory, req.body);
        await memory.save();
        res.json(memory);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete a memory
router.delete('/:id', auth, async (req, res) => {
    try {
        if (global.mockMode) {
            const initialLength = global.mockData.memories.length;
            global.mockData.memories = global.mockData.memories.filter(m => !(m._id === req.params.id && m.userId === req.user.id));
            if (global.mockData.memories.length === initialLength) return res.status(404).json({ message: 'Memory not found' });
            return res.json({ message: 'Memory deleted' });
        }
        const result = await Memory.deleteOne({ _id: req.params.id, userId: req.user.id });
        if (result.deletedCount === 0) return res.status(404).json({ message: 'Memory not found' });
        res.json({ message: 'Memory deleted' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Toggle completion status
router.patch('/:id/toggle', auth, async (req, res) => {
    try {
        if (global.mockMode) {
            const index = global.mockData.memories.findIndex(m => m._id === req.params.id && m.userId === req.user.id);
            if (index === -1) return res.status(404).json({ message: 'Memory not found' });

            global.mockData.memories[index].isCompleted = !global.mockData.memories[index].isCompleted;
            return res.json(global.mockData.memories[index]);
        }
        const memory = await Memory.findOne({ _id: req.params.id, userId: req.user.id });
        if (!memory) return res.status(404).json({ message: 'Memory not found' });

        memory.isCompleted = !memory.isCompleted;
        await memory.save();
        res.json(memory);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
