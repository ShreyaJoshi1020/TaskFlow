// Task controller - handles business logic for task operations
const Task = require('../models/Task');

// Get all tasks with optional filters
const getAllTasks = async (req, res) => {
  try {
    // Extract query parameters for filtering
    const { completed, priority, search } = req.query;
    
    const query = {};
    if (completed !== undefined) {
      query.completed = completed === 'true';
    }
    if (priority) {
      query.priority = priority;
    }

    // Search by title or description
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
      ];
    }

    const tasks = await Task.find(query).sort({ createdAt: -1 });
    res.json({ tasks });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching tasks', error: error.message });
  }
};

// Get single task by ID
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json({ task });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching task', error: error.message });
  }
};

// Create a new task
const createTask = async (req, res) => {
  try {
    const taskData = req.body;

    // Validate required fields
    if (!taskData.title || typeof taskData.title !== 'string' || taskData.title.trim().length === 0) {
      return res.status(400).json({ message: 'Task title is required' });
    }

    if (taskData.title.length > 100) {
      return res.status(400).json({ message: 'Task title must be 100 characters or less' });
    }

    if (taskData.priority && !['low', 'medium', 'high'].includes(taskData.priority)) {
      return res.status(400).json({ message: 'Invalid priority. Must be low, medium, or high' });
    }

    const task = new Task({
      title: taskData.title.trim(),
      description: taskData.description || '',
      course: taskData.course?.trim() || 'General',
      estimatedMinutes: Number(taskData.estimatedMinutes) || 60,
      steps: Array.isArray(taskData.steps) ? taskData.steps : [],
      completed: taskData.completed || false,
      priority: taskData.priority || 'medium',
      dueDate: taskData.dueDate || null,
      reminderAt: taskData.reminderAt || null,
    });

    await task.save();
    res.status(201).json({ task });
  } catch (error) {
    res.status(500).json({ message: 'Error creating task', error: error.message });
  }
};

// Update task by ID
const updateTask = async (req, res) => {
  try {
    const taskData = req.body;
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Validate fields if provided
    if (taskData.title !== undefined) {
      if (typeof taskData.title !== 'string' || taskData.title.trim().length === 0) {
        return res.status(400).json({ message: 'Task title cannot be empty' });
      }
      if (taskData.title.length > 100) {
        return res.status(400).json({ message: 'Task title must be 100 characters or less' });
      }
    }

    if (taskData.priority && !['low', 'medium', 'high'].includes(taskData.priority)) {
      return res.status(400).json({ message: 'Invalid priority. Must be low, medium, or high' });
    }

    // Update task fields
    if (taskData.title !== undefined) task.title = taskData.title.trim();
    if (taskData.description !== undefined) task.description = taskData.description;
    if (taskData.course !== undefined) task.course = taskData.course.trim() || 'General';
    if (taskData.estimatedMinutes !== undefined) task.estimatedMinutes = Number(taskData.estimatedMinutes);
    if (taskData.steps !== undefined) task.steps = taskData.steps;
    if (taskData.completed !== undefined) task.completed = taskData.completed;
    if (taskData.priority !== undefined) task.priority = taskData.priority;
    if (taskData.dueDate !== undefined) task.dueDate = taskData.dueDate;
    if (taskData.reminderAt !== undefined) task.reminderAt = taskData.reminderAt || null;

    await task.save();
    res.json({ task });
  } catch (error) {
    res.status(500).json({ message: 'Error updating task', error: error.message });
  }
};

// Delete task by ID
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting task', error: error.message });
  }
};

// Toggle task completion status
const toggleTaskCompletion = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    task.completed = !task.completed;
    await task.save();
    res.json({ task });
  } catch (error) {
    res.status(500).json({ message: 'Error updating task status', error: error.message });
  }
};

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  toggleTaskCompletion,
};
