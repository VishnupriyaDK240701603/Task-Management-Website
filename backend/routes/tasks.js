const express = require('express');
const Task = require('../models/Task');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get all tasks for user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// Get task analytics/stats
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id });

    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const pending = tasks.filter(t => t.status === 'pending').length;
    const overdue = tasks.filter(t => t.status === 'overdue').length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    // Tasks completed per day (last 7 days)
    const dailyCompleted = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const count = tasks.filter(t => {
        if (!t.completedAt) return false;
        const ca = new Date(t.completedAt);
        return ca >= date && ca < nextDate;
      }).length;

      dailyCompleted.push({
        date: date.toISOString().split('T')[0],
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        count
      });
    }

    // Average completion time (in hours)
    const completedTasks = tasks.filter(t => t.completedAt);
    let avgCompletionTime = 0;
    if (completedTasks.length > 0) {
      const totalTime = completedTasks.reduce((sum, t) => {
        return sum + (new Date(t.completedAt) - new Date(t.createdAt));
      }, 0);
      avgCompletionTime = Math.round(totalTime / completedTasks.length / (1000 * 60 * 60));
    }

    // Recently completed tasks
    const recentCompleted = tasks
      .filter(t => t.completedAt)
      .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
      .slice(0, 5)
      .map(t => ({
        _id: t._id,
        title: t.title,
        completedAt: t.completedAt
      }));

    res.json({
      total,
      completed,
      pending,
      overdue,
      completionRate,
      dailyCompleted,
      avgCompletionTime,
      recentCompleted
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Create a task
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, description, deadline } = req.body;

    if (!title || !deadline) {
      return res.status(400).json({ error: 'Title and deadline are required' });
    }

    const parsedDeadline = new Date(deadline);

    const task = new Task({
      title,
      description,
      deadline: parsedDeadline,
      originalDeadline: parsedDeadline,
      user: req.user.id,
      status: parsedDeadline < new Date() ? 'overdue' : 'pending'
    });

    await task.save();

    const io = req.app.get('io');
    io.to(req.user.id).emit('taskCreated', task);

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// Update task (full edit: title, description, deadline, status)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { status, title, description, deadline } = req.body;
    const updateData = {};

    if (status !== undefined) updateData.status = status;
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (deadline !== undefined) {
      const parsedDeadline = new Date(deadline);
      updateData.deadline = parsedDeadline;
      // If the new deadline is in the future and task was overdue, set back to pending
      if (parsedDeadline > new Date()) {
        const existingTask = await Task.findOne({ _id: req.params.id, user: req.user.id });
        if (existingTask && existingTask.status === 'overdue') {
          updateData.status = 'pending';
        }
      }
    }

    if (status === 'completed') {
      updateData.completedAt = new Date();
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      updateData,
      { new: true }
    );

    if (!task) return res.status(404).json({ error: 'Task not found' });

    const io = req.app.get('io');
    io.to(req.user.id).emit('taskUpdated', task);

    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// Extend task deadline
router.put('/:id/extend', authMiddleware, async (req, res) => {
  try {
    const { newDeadline } = req.body;
    
    if (!newDeadline) {
      return res.status(400).json({ error: 'New deadline is required' });
    }

    const parsedNewDeadline = new Date(newDeadline);

    const task = await Task.findOne({ _id: req.params.id, user: req.user.id });
    
    if (!task) return res.status(404).json({ error: 'Task not found' });
    
    task.extendedDeadline = parsedNewDeadline;
    task.deadline = parsedNewDeadline;
    
    if (task.status === 'overdue' && parsedNewDeadline > new Date()) {
        task.status = 'pending';
    }

    await task.save();

    const io = req.app.get('io');
    io.to(req.user.id).emit('taskUpdated', task);

    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Failed to extend deadline' });
  }
});

// Delete task
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const io = req.app.get('io');
    io.to(req.user.id).emit('taskDeleted', task._id);

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

module.exports = router;
