import { Task } from '../../../domain/entities/Task'
import { ITaskRepository } from '../../../domain/repositories/ITaskRepository'
import { IProjectRepository } from '../../../domain/repositories/IProjectRepository'
import { NotFoundError, ForbiddenError, ValidationError } from '../../../shared/errors/AppError'

export interface CreateTaskInput {
  title: string
  description?: string
  projectId: string
  assigneeId?: string
  dueDate?: Date
  requesterId: string
}

export interface CreateTaskOutput {
  taskId: string
  title: string
  status: string
  projectId: string
  aiJobQueued: boolean
}

export interface IQueueService {
  add(jobName: string, data: unknown): Promise<void>
}

export class CreateTaskUseCase {
  constructor(
    private taskRepository: ITaskRepository,
    private projectRepository: IProjectRepository,
    private queueService: IQueueService
  ) {}

  async execute(input: CreateTaskInput): Promise<CreateTaskOutput> {
    if (!input.title || input.title.trim().length === 0) {
      throw new ValidationError('Task title is required')
    }

    const project = await this.projectRepository.findById(input.projectId)
    if (!project) {
      throw new NotFoundError('Project')
    }

    if (!project.hasAccess(input.requesterId)) {
      throw new ForbiddenError()
    }

    const task = Task.create({
      title: input.title,
      description: input.description,
      projectId: input.projectId,
      assigneeId: input.assigneeId,
      dueDate: input.dueDate,
    })

    await this.taskRepository.save(task)

    let aiJobQueued = false
    try {
      await this.queueService.add('ai:estimate-task', {
        taskId: task.id,
        title: task.title,
        description: task.description,
        projectId: task.projectId,
      })
      await this.queueService.add('ai:reprioritize-project', {
        projectId: task.projectId,
      })
      aiJobQueued = true
    } catch {
      // fila caindo não quebra a criação da tarefa
    }

    return {
      taskId: task.id,
      title: task.title,
      status: task.status,
      projectId: task.projectId,
      aiJobQueued,
    }
  }
}
