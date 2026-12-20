import axios from 'axios'

const API_BASE_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/tasks`

const normalizeTask = (task) => ({ ...task, id: task._id || task.id })

export const taskService = {
  async getAllTasks(params = {}) {
    const { data } = await axios.get(API_BASE_URL, { params })
    return (data.tasks || []).map(normalizeTask)
  },

  async getTask(id) {
    const { data } = await axios.get(`${API_BASE_URL}/${id}`)
    return normalizeTask(data.task)
  },

  async createTask(taskData) {
    const { data } = await axios.post(API_BASE_URL, taskData)
    return normalizeTask(data.task)
  },

  async updateTask(id, taskData) {
    const { data } = await axios.put(`${API_BASE_URL}/${id}`, taskData)
    return normalizeTask(data.task)
  },

  async deleteTask(id) {
    const { data } = await axios.delete(`${API_BASE_URL}/${id}`)
    return data
  },

  async toggleTaskCompletion(id) {
    const { data } = await axios.patch(`${API_BASE_URL}/${id}/complete`)
    return normalizeTask(data.task)
  },
}
