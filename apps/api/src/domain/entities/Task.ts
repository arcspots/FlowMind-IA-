import { randomUUID } from 'crypto'

export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical'

export interface TaskProps {
  id: string
  title: string
  description?: string
  status: TaskStatus
  priority: TaskPriority
  projectId: string
  assigneeId?: string
  estimatedHours?: number
  aiPriorityScore?: number
  createdAt: Date
  updatedAt: Date
  dueDate?: Date
}

export class Task {
  private constructor(private props: TaskProps) {}

  static create(input: {
    title: string
    description?: string
    projectId: string
    assigneeId?: string
    dueDate?: Date
  }): Task {
    if (!input.title || input.title.trim().length === 0) {
      throw new Error('Task title is required')
    }
    if (input.title.length > 200) {
      throw new Error('Task title must be less than 200 characters')
    }

    return new Task({
      id: randomUUID(),
      title: input.title.trim(),
      description: input.description,
      status: 'backlog',
      priority: 'medium',
      projectId: input.projectId,
      assigneeId: input.assigneeId,
      dueDate: input.dueDate,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
  }

  static restore(props: TaskProps): Task {
    return new Task(props)
  }

  moveToStatus(newStatus: TaskStatus): void {
    const validTransitions: Record<TaskStatus, TaskStatus[]> = {
      backlog: ['todo'],
      todo: ['in_progress', 'backlog'],
      in_progress: ['done', 'todo'],
      done: [],
    }

    if (!validTransitions[this.props.status].includes(newStatus)) {
      throw new Error(
        `Cannot move task from ${this.props.status} to ${newStatus}`
      )
    }

    this.props.status = newStatus
    this.props.updatedAt = new Date()
  }

  updateAiInsights(estimatedHours: number, priorityScore: number): void {
    this.props.estimatedHours = estimatedHours
    this.props.aiPriorityScore = priorityScore
    this.props.updatedAt = new Date()
  }

  isOverdue(): boolean {
    if (!this.props.dueDate) return false
    return this.props.dueDate < new Date() && this.props.status !== 'done'
  }

  isBlocked(): boolean {
    return (
      this.props.status === 'in_progress' &&
      this.props.updatedAt < new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
    )
  }

  get id() { return this.props.id }
  get title() { return this.props.title }
  get description() { return this.props.description }
  get status() { return this.props.status }
  get priority() { return this.props.priority }
  get projectId() { return this.props.projectId }
  get assigneeId() { return this.props.assigneeId }
  get estimatedHours() { return this.props.estimatedHours }
  get aiPriorityScore() { return this.props.aiPriorityScore }
  get createdAt() { return this.props.createdAt }
  get updatedAt() { return this.props.updatedAt }
  get dueDate() { return this.props.dueDate }

  toJSON(): TaskProps {
    return { ...this.props }
  }
}
