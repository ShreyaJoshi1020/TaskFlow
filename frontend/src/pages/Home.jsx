// Main task list component
// Displays all tasks with status, edit/delete actions

import { useState } from 'react'
import TaskItem from './TaskItem.jsx'
import { FaCheckmark, FaTrash2, FaPlus } from 'react-icons/fa'

const TaskList = ({ tasks, onToggleCompletion, onDelete }) => {
  const [editingId, setEditingId] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')

  const handleEditTask = (id) => {
    setEditingId(id)
    setEditTitle(tasks.find((t) => t.id === id)?.title || '')
    setEditDescription(tasks.find((t) => t.id === id)?.description || '')
  }

  const handleSaveEdit = (id) => {
    if (editTitle && editDescription) {
      onToggleCompletion(id, true)
      onDelete(id)
      // In a real app, we'd update the task in backend here
    }
    setEditingId(null)
    setEditTitle('')
    setEditDescription('')
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditTitle('')
    setEditDescription('')
  }

  return (
    <div className="task-list">
      <h2>My Tasks</h2>

      {tasks.length === 0 ? (
        <p style={{ padding: '20px', color: '#6b7280' }}>
          No tasks yet. Add your first one!
        </p>
      ) : (
        <div className="task-list-grid">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={() => onToggleCompletion(task.id)}
              onDelete={() => onDelete(task.id)}
              onEdit={handleEditTask}
            />
          ))}
        </div>
      )}

      {editingId !== null && (
        <div className="edit-modal-overlay" onClick={handleCancelEdit}>
          <div className="edit-modal">
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="Title"
              className="modal-input"
            />
            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder="Description"
              className="modal-textarea"
            />
            <div className="modal-actions">
              <button
                onClick={handleSaveEdit}
                className="btn-save-modal"
              >
                Save
              </button>
              <button
                onClick={handleCancelEdit}
                className="btn-cancel-modal"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default TaskList
