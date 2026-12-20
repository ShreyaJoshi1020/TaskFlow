import { useEffect, useMemo, useState } from 'react'
import { Bell, Check, CheckCircle2, Circle, Clock3, ListTodo, Plus, Search, Sparkles, Target, Trash2, Pencil, X, CalendarDays, LayoutDashboard } from 'lucide-react'
import { taskService } from './services/api'
import './App.css'

const emptyForm = { title: '', description: '', course: '', estimatedMinutes: 30, priority: 'medium', dueDate: '', reminderAt: '', stepsText: '' }
const dateKey = value => value ? String(value).slice(0, 10) : ''
const prettyDate = value => value ? new Date(`${String(value).slice(0, 10)}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'No due date'
const formatTime = minutes => minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)}h${minutes % 60 ? ` ${minutes % 60}m` : ''}`
const taskErrorMessage = (error, fallback) => error.response?.data?.message || (error.request ? 'Cannot reach the TaskFlow server. Make sure the backend is running on port 5000.' : fallback)
const toLocalInputValue = value => {
  if (!value) return ''
  const date = new Date(value)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

function App() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('open')
  const [priority, setPriority] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    taskService.getAllTasks().then(setTasks)
      .catch(err => setError(taskErrorMessage(err, 'Could not load tasks.')))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!('Notification' in window) || Notification.permission !== 'granted') return undefined
    const checkReminders = () => {
      const now = Date.now()
      tasks.forEach(task => {
        if (task.completed || !task.reminderAt || new Date(task.reminderAt).getTime() > now) return
        const reminderKey = `taskflow-reminder-${task.id}-${task.reminderAt}`
        if (localStorage.getItem(reminderKey)) return
        new Notification('Task reminder', { body: task.title, tag: reminderKey, icon: '/favicon.svg' })
        localStorage.setItem(reminderKey, 'sent')
      })
    }
    checkReminders()
    const timer = window.setInterval(checkReminders, 15000)
    return () => window.clearInterval(timer)
  }, [tasks])

  const now = new Date()
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  const visibleTasks = useMemo(() => tasks.filter(task => {
    const query = search.trim().toLowerCase()
    const matchesQuery = !query || `${task.title} ${task.description || ''} ${task.course || ''}`.toLowerCase().includes(query)
    const matchesStatus = status === 'all' || (status === 'completed' ? task.completed : !task.completed)
    const matchesPriority = priority === 'all' || task.priority === priority
    return matchesQuery && matchesStatus && matchesPriority
  }).sort((a, b) => Number(a.completed) - Number(b.completed) || (dateKey(a.dueDate) || '9999').localeCompare(dateKey(b.dueDate) || '9999')), [tasks, search, status, priority])
  const openTasks = tasks.filter(task => !task.completed)
  const completedCount = tasks.length - openTasks.length
  const overdueCount = openTasks.filter(task => dateKey(task.dueDate) && dateKey(task.dueDate) < todayKey).length
  const dueTodayCount = openTasks.filter(task => dateKey(task.dueDate) === todayKey).length

  const openCreate = () => { setEditingId(null); setForm(emptyForm); setError(''); setModalOpen(true) }
  const openEdit = task => {
    setEditingId(task.id)
    setForm({ title: task.title || '', description: task.description || '', course: task.course === 'General' ? '' : (task.course || ''), estimatedMinutes: task.estimatedMinutes || 30, priority: task.priority || 'medium', dueDate: dateKey(task.dueDate), reminderAt: toLocalInputValue(task.reminderAt), stepsText: (task.steps || []).map(step => step.title).join('\n') })
    setError(''); setModalOpen(true)
  }
  const closeModal = () => { setModalOpen(false); setEditingId(null); setForm(emptyForm) }
  const saveTask = async event => {
    event.preventDefault(); setSaving(true); setError('')
    const previousSteps = tasks.find(task => task.id === editingId)?.steps || []
    const steps = form.stepsText.split('\n').map((title, index) => ({ title: title.trim(), completed: previousSteps[index]?.title === title.trim() && previousSteps[index].completed })).filter(step => step.title)
    if (form.reminderAt && new Date(form.reminderAt).getTime() <= Date.now()) {
      setError('Choose a reminder time in the future.')
      setSaving(false)
      return
    }
    if (form.reminderAt && 'Notification' in window && Notification.permission === 'default') {
      try { await Notification.requestPermission() } catch { /* Task still saves if notification permission is unavailable. */ }
    }
    const payload = { title: form.title.trim(), description: form.description.trim(), course: form.course.trim() || 'General', estimatedMinutes: Number(form.estimatedMinutes), priority: form.priority, dueDate: form.dueDate || null, reminderAt: form.reminderAt ? new Date(form.reminderAt).toISOString() : null, steps }
    try {
      if (editingId) {
        const updated = await taskService.updateTask(editingId, payload)
        setTasks(current => current.map(task => task.id === editingId ? updated : task))
      } else {
        const created = await taskService.createTask(payload)
        setTasks(current => [created, ...current])
      }
      closeModal()
    } catch (err) { setError(taskErrorMessage(err, 'Could not save this task.')) }
    finally { setSaving(false) }
  }
  const toggleTask = async task => {
    try {
      const updated = await taskService.toggleTaskCompletion(task.id)
      setTasks(current => current.map(item => item.id === task.id ? updated : item))
    } catch (err) { setError(taskErrorMessage(err, 'Could not update task status.')) }
  }
  const updateTask = async (id, changes) => {
    try {
      const updated = await taskService.updateTask(id, changes)
      setTasks(current => current.map(task => task.id === id ? updated : task))
    } catch (err) { setError(taskErrorMessage(err, 'Could not update this task.')) }
  }
  const deleteTask = async id => {
    if (!window.confirm('Delete this task?')) return
    try { await taskService.deleteTask(id); setTasks(current => current.filter(task => task.id !== id)) }
    catch (err) { setError(taskErrorMessage(err, 'Could not delete this task.')) }
  }

  return <main className="planner-app task-manager-app">
    <aside className="sidebar">
      <a className="planner-logo" href="#home"><span className="logo-symbol"><CheckCircle2 size={19} /></span><span>TaskFlow</span></a>
      <div className="side-label">YOUR WORKSPACE</div>
      <div className="side-link active"><LayoutDashboard size={18} /> My tasks <span className="side-count">{openTasks.length}</span></div>
      <div className="side-tip"><Sparkles size={17} /><strong>Keep it moving</strong><p>One clear task at a time. You’ve got this.</p></div>
      <div className="sidebar-foot">Make space for what matters.</div>
    </aside>

    <section className="planner-main" id="home">
      <header className="planner-topbar"><div className="mobile-brand"><span className="logo-symbol"><CheckCircle2 size={18} /></span>TaskFlow</div><div className="today-label"><span className="online-dot" /> Your tasks, all in one place</div><button className="primary-button" onClick={openCreate}><Plus size={17} /> New task</button></header>
      <div className="planner-content">
        <section className="welcome-row"><div><div className="kicker">TASK OVERVIEW</div><h1>Get things done.</h1><p>A little progress adds up. Pick a task and get started.</p></div><div className="focus-badge"><Target size={18} /><span><strong>{openTasks.length} active tasks</strong><small>{dueTodayCount ? `${dueTodayCount} due today` : 'You’re making progress'}</small></span></div></section>
        {error && <div className="planner-error" role="alert">{error}<button onClick={() => setError('')} aria-label="Dismiss error"><X size={17} /></button></div>}
        <section className="overview-cards" aria-label="Task overview">
          <article className="overview-card"><span className="overview-icon violet"><ListTodo size={19} /></span><div><strong>{openTasks.length}</strong><span>To do</span></div></article>
          <article className="overview-card"><span className="overview-icon blue"><CalendarDays size={19} /></span><div><strong>{dueTodayCount}</strong><span>Due today</span></div></article>
          <article className="overview-card"><span className="overview-icon green"><CheckCircle2 size={19} /></span><div><strong>{completedCount}</strong><span>Completed</span></div></article>
          <article className="overview-card"><span className="overview-icon coral"><Clock3 size={19} /></span><div><strong>{overdueCount}</strong><span>Overdue</span></div></article>
        </section>
        <section className="plan-section task-list-section">
          <div className="plan-heading"><div><div className="kicker">YOUR LIST</div><h2>My tasks</h2></div><div className="plan-tools">
            <label className="planner-search"><Search size={16} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search tasks" /></label>
            <select value={status} onChange={event => setStatus(event.target.value)} aria-label="Filter by status"><option value="open">To do</option><option value="all">All tasks</option><option value="completed">Completed</option></select>
            <select value={priority} onChange={event => setPriority(event.target.value)} aria-label="Filter by priority"><option value="all">Any priority</option><option value="high">High priority</option><option value="medium">Medium priority</option><option value="low">Low priority</option></select>
          </div></div>
          {loading ? <div className="planner-empty">Loading your tasks…</div> : <div className="assignment-list">{visibleTasks.map(task => <TaskCard key={task.id} task={task} onToggle={toggleTask} onEdit={openEdit} onDelete={deleteTask} onToggleStep={(item, stepId) => updateTask(item.id, { steps: item.steps.map(step => step._id === stepId ? { ...step, completed: !step.completed } : step) })} />)}{!visibleTasks.length && <div className="task-empty"><span><Circle size={22} /></span><strong>{tasks.length ? 'No tasks match those filters' : 'Nothing on your list yet'}</strong><p>{tasks.length ? 'Try changing your search or filters.' : 'Add your first task and make a start.'}</p>{!tasks.length && <button className="primary-button" onClick={openCreate}><Plus size={16} /> Create a task</button>}</div>}</div>}
        </section>
      </div>
    </section>
    {modalOpen && <div className="planner-modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) closeModal() }}><section className="planner-modal" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
      <header className="modal-heading"><div><div className="kicker">TASK DETAILS</div><h2 id="task-modal-title">{editingId ? 'Edit task' : 'Create a task'}</h2></div><button className="modal-x" onClick={closeModal} aria-label="Close dialog"><X size={20} /></button></header>
      <form onSubmit={saveTask}>
        <label className="field-label">Task name<input required maxLength={100} autoFocus value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} placeholder="e.g. Send project proposal" /></label>
        <div className="two-fields"><label className="field-label">Category<input value={form.course} onChange={event => setForm({ ...form, course: event.target.value })} placeholder="e.g. Work, Personal" /></label><label className="field-label">Due date<input type="date" value={form.dueDate} onChange={event => setForm({ ...form, dueDate: event.target.value })} /></label></div>
        <label className="field-label reminder-field"><span><Bell size={14} /> Remind me at <small>Optional</small></span><input type="datetime-local" min={toLocalInputValue(Date.now())} value={form.reminderAt} onChange={event => setForm({ ...form, reminderAt: event.target.value })} /><small className="reminder-help">A browser notification appears when TaskFlow is open.</small></label>
        <div className="two-fields"><label className="field-label">Time estimate (minutes)<input type="number" min="5" max="1440" step="5" value={form.estimatedMinutes} onChange={event => setForm({ ...form, estimatedMinutes: event.target.value })} /></label><label className="field-label">Priority<select value={form.priority} onChange={event => setForm({ ...form, priority: event.target.value })}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label></div>
        <label className="field-label">Notes <span>Optional</span><textarea rows={2} value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} placeholder="Add useful details" /></label>
        <label className="field-label">Checklist <span>One item per line</span><textarea rows={3} value={form.stepsText} onChange={event => setForm({ ...form, stepsText: event.target.value })} placeholder={'Gather what you need\nDo the task\nReview and finish'} /></label>
        {error && <div className="modal-error" role="alert">{error}</div>}
        <footer className="modal-actions"><button type="button" className="modal-cancel" onClick={closeModal}>Cancel</button><button type="submit" className="primary-button" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Create task'}</button></footer>
      </form>
    </section></div>}
  </main>
}

function TaskCard({ task, onToggle, onEdit, onDelete, onToggleStep }) {
  const steps = task.steps || []
  const completeSteps = steps.filter(step => step.completed).length
  return <article className={`assignment-card task-card ${task.completed ? 'is-complete' : ''}`}>
    <div className="assignment-top"><button className={`task-check ${task.completed ? 'checked' : ''}`} onClick={() => onToggle(task)} aria-label={task.completed ? 'Reopen task' : 'Complete task'}>{task.completed && <Check size={13} />}</button><div className="assignment-title-wrap"><h3>{task.title}</h3><span>{task.course && task.course !== 'General' ? task.course : 'General'}</span></div><span className={`priority-pill ${task.priority}`}>{task.priority || 'medium'}</span></div>
    {task.description && <p className="assignment-description">{task.description}</p>}
    {steps.length > 0 && <div className="step-progress"><div className="step-progress-label"><span>Checklist</span><span>{completeSteps}/{steps.length}</span></div><div className="progress-track"><span style={{ width: `${(completeSteps / steps.length) * 100}%` }} /></div>{steps.map(step => <button className={`step-row ${step.completed ? 'done' : ''}`} key={step._id || step.title} onClick={() => onToggleStep(task, step._id)}><span className="step-check">{step.completed ? <Check size={11} /> : null}</span>{step.title}</button>)}</div>}
    <div className="task-card-bottom"><div className="assignment-footer"><span><CalendarDays size={13} /> {prettyDate(task.dueDate)}</span><span><Clock3 size={13} /> {formatTime(task.estimatedMinutes || 30)}</span>{task.reminderAt && <span className="task-reminder"><Bell size={13} /> {new Date(task.reminderAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>}</div><div className="assignment-actions"><button onClick={() => onEdit(task)} aria-label="Edit task"><Pencil size={14} /></button><button onClick={() => onDelete(task.id)} aria-label="Delete task"><Trash2 size={14} /></button></div></div>
  </article>
}

export default App
