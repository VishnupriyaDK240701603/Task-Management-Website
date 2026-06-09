const cron = require('node-cron');
const Task = require('../models/Task');

const startOverdueChecker = (io) => {
  // Run every minute
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      
      // Find tasks that are pending and their deadline has passed
      const overdueTasks = await Task.find({
        status: 'pending',
        deadline: { $lt: now }
      });

      if (overdueTasks.length > 0) {
        console.log(`Found ${overdueTasks.length} tasks to mark as overdue.`);

        // Mark them as overdue
        const taskIds = overdueTasks.map(t => t._id);
        await Task.updateMany(
          { _id: { $in: taskIds } },
          { $set: { status: 'overdue' } }
        );

        // Fetch updated tasks to emit to users
        const updatedTasks = await Task.find({ _id: { $in: taskIds } });

        updatedTasks.forEach(task => {
          // Emit event to the specific user's room
          io.to(task.user.toString()).emit('taskOverdue', task);
        });
      }
    } catch (error) {
      console.error('Error checking overdue tasks:', error);
    }
  });
  
  console.log('Overdue checker background job started.');
};

module.exports = startOverdueChecker;
