// Add task form component
// Beautiful form for adding new tasks with validation

import { useState } from 'react'
import { FaPlus } from 'react-icons/fa'
import './AddTaskForm.css'

const AddTaskForm = ({ onAddTask }) => {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Basic validation
    if (!title.trim()) {
      setError('Task title is required')
      return
    }

    if (title.length > 100) {
      setError('Title is too long (max 100 characters)')
      return
    }

    setIsSubmitting(true)
    
    try {
      const newTask = {
        id: Date.now(),
        title: title.trim(),
        description: description.trim() || 'No description',
        completed: false,
        createdAt: new Date().toISOString(),
        priority: 'medium', // default priority
      }

      await onAddTask(newTask)
      setTitle('')
      setDescription('')
      // In a real app, we'd update state with the new task
    } catch (err) {
      setError('Failed to add task. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="add-task-form">
      <h3>Add New Task</h3>
      
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}
      
      <div className="form-group">
        <label htmlFor="task-title" className="sr-only">
          Task Title
        </label>
        <input
          type="text"
          id="task-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
          className="input"
          maxLength="100"
          required
        />
        {error && title && title.length > 0 && (
          <div className="error-message">{error}</div>
        )}
      </div>
      
      <div className="form-group">
        <label htmlFor="task-description" className="sr-only">
          Description
        </label>
        <textarea
          id="task-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional description"
          className="textarea"
        />
      </div>
      
      <div className="form-actions">
        <button
          type="submit"
          className="submit-btn"
          disabled={isSubmitting}
          aria-label="Add task"
        >
          {isSubmitting ? 'Adding...' : 'Add Task'}
        </button>
      </div>
      
      <p className="form-hint">
        Add tasks with title and optional description. Tasks can be marked complete later.
      </p>
    </form>
  )
}

export default AddTaskForm