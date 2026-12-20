// Task routes backed by the MongoDB task controller.
const express = require('express')
const taskController = require('../controllers/taskController')

const router = express.Router()

router.get('/', taskController.getAllTasks)
router.get('/:id', taskController.getTaskById)
router.post('/', taskController.createTask)
router.put('/:id', taskController.updateTask)
router.delete('/:id', taskController.deleteTask)
router.patch('/:id/complete', taskController.toggleTaskCompletion)

module.exports = router
