// Task model for MongoDB
const mongoose = require('mongoose');

const studyStepSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  completed: { type: Boolean, default: false },
}, { _id: true });

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    minlength: 1,
    maxlength: 100,
  },
  description: {
    type: String,
    default: '',
  },
  course: {
    type: String,
    trim: true,
    default: 'General',
    maxlength: 80,
  },
  estimatedMinutes: {
    type: Number,
    min: 5,
    default: 60,
  },
  steps: {
    type: [studyStepSchema],
    default: [],
  },
  completed: {
    type: Boolean,
    default: false,
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium',
  },
  dueDate: {
    type: Date,
  },
  reminderAt: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);
