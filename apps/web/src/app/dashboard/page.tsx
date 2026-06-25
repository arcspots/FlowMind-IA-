'use client'
import { useState } from 'react'

type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'done'

interface Task {
  id: string
  title: string
  status: TaskStatus
  priority: 'low' | 'medium' | 'high' | 'critical'
  estimatedHours?: number
  aiPriorityScore?: number
  assignee?: string
}

const COLUMNS: { id: TaskStatus; label: string; color: string }[] = [
  { id: 'backlog',     label: 'Backlog',      color: 'border-gray-600' },
  { id: 'todo',        label: 'A fazer',       color: 'border-blue-500' },
  { id: 'in_progress', label: 'Em progresso',  color: 'border-yellow-500' },
  { id: 'done',        label: 'Concluído',     color: 'border-green-500' },
]

const PRIORITY_COLORS = {
  low:      'bg-gray-700 text-gray-300',
  medium:   'bg-blue-900 text-blue-300',
  high:     'bg-orange-900 text-orange-300',
  critical: 'bg-red-900 text-red-300',
}

const INITIAL_TASKS: Task[] = [
  { id: '1', title: 'Setup autenticação JWT',     status: 'done',        priority: 'high',     estimatedHours: 3,  aiPriorityScore: 82, assignee: 'Ana' },
  { id: '2', title: 'Implementar CRUD de tarefas', status: 'in_progress', priority: 'high',     estimatedHours: 5,  aiPriorityScore: 91, assignee: 'Bruno' },
  { id: '3', title: 'Integrar BullMQ',             status: 'in_progress', priority: 'critical', estimatedHours: 4,  aiPriorityScore: 95, assignee: 'Ana' },
  { id: '4', title: 'Criar Estimator Agent',       status: 'todo',        priority: 'high',     estimatedHours: 6,  aiPriorityScore: 88 },
  { id: '5', title: 'Dashboard frontend',          status: 'todo',        priority: 'medium',   estimatedHours: 8,  aiPriorityScore: 71 },
  { id: '6', title: 'Testes unitários Use Cases',  status: 'backlog',     priority: 'medium',   aiPriorityScore: 65 },
  { id: '7', title: 'Deploy na Railway',           status: 'backlog',     priority: 'low',      aiPriorityScore: 40 },
]

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS)
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [aiRunning, setAiRunning] = useState(false)
  const [activeInsight, setActiveInsight] = useState<string | null>(null)

  const addTask = () => {
    if (!newTaskTitle.trim()) return
    const task: Task = {
      id: Date.now().toString(),
      title: newTaskTitle.trim(),
      status: 'backlog',
      priority: 'medium',
    }
    setTasks(prev => [...prev, task])
    setNewTaskTitle('')

    setTimeout(() => {
      setTasks(prev => prev.map(t =>
        t.id === task.id
          ? { ...t, estimatedHours: Math.floor(Math.random() * 8) + 1, aiPriorityScore: Math.floor(Math.random() * 40) + 50 }
          : t
      ))
    }, 2000)
  }

  const runAgents = () => {
    setAiRunning(true)
    setActiveInsight('Analisando board...')
    setTimeout(() => setActiveInsight('Detectando tarefas bloqueadas...'), 1000)
    setTimeout(() => setActiveInsight('Recalculando prioridades...'), 2000)
    setTimeout(() => {
      setActiveInsight('✅ 2 tarefas em risco detectadas. Prioridades atualizadas.')
      setAiRunning(false)
    }, 3000)
  }

  return (
    <div className="min-h-screen bg-gray-950 p-6 space-y-6">

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">FlowMind <span className="text-brand-500">Dashboard</span></h1>
          <p className="text-gray-500 text-sm mt-1">Projeto: FlowMind v1.0</p>
        </div>
        <button
          onClick={runAgents}
          disabled={aiRunning}
          className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-semibold px-4 py-2 rounded-xl transition-colors text-sm"
        >
          {aiRunning ? (
            <><span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /> Processando...</>
          ) : (
            <><span>🤖</span> Rodar Agentes de IA</>
          )}
        </button>
      </div>

      {activeInsight && (
        <div className="bg-brand-900/20 border border-brand-500/30 rounded-xl px-4 py-3 text-brand-500 text-sm font-medium">
          {activeInsight}
        </div>
      )}

      <div className="flex gap-2">
        <input
          value={newTaskTitle}
          onChange={e => setNewTaskTitle(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTask()}
          placeholder="Nova tarefa... (Enter para criar)"
          className="flex-1 bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-brand-500 transition-colors"
        />
        <button
          onClick={addTask}
          className="bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
        >
          + Adicionar
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {COLUMNS.map(col => {
          const colTasks = tasks.filter(t => t.status === col.id)
          return (
            <div key={col.id} className="space-y-3">
              <div className={`flex items-center justify-between border-b-2 pb-2 ${col.color}`}>
                <span className="font-semibold text-sm">{col.label}</span>
                <span className="bg-gray-800 text-gray-400 text-xs px-2 py-0.5 rounded-full">{colTasks.length}</span>
              </div>
              <div className="space-y-2">
                {colTasks.map(task => (
                  <div key={task.id} className="bg-gray-900 border border-gray-800 hover:border-gray-700 rounded-xl p-3 space-y-2 transition-colors cursor-pointer">
                    <p className="text-sm font-medium leading-snug">{task.title}</p>
                    <div className="flex items-center justify-between">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_COLORS[task.priority]}`}>
                        {task.priority}
                      </span>
                      {task.assignee && (
                        <span className="text-xs text-gray-500">{task.assignee}</span>
                      )}
                    </div>
                    {(task.estimatedHours || task.aiPriorityScore) && (
                      <div className="flex gap-2 pt-1 border-t border-gray-800">
                        {task.estimatedHours && (
                          <span className="text-xs text-gray-500">⏱ {task.estimatedHours}h</span>
                        )}
                        {task.aiPriorityScore && (
                          <span className="text-xs text-brand-500 font-mono">AI {task.aiPriorityScore}</span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

    </div>
  )
}
