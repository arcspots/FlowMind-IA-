import { PrismaClient } from '@prisma/client'
import { Task, TaskStatus, TaskPriority } from '../../../domain/entities/Task'
import { ITaskRepository } from '../../../domain/repositories/ITaskRepository'

export class PrismaTaskRepository implements ITaskRepository {
  constructor(private prisma: PrismaClient) {}

  async findById(id: string): Promise<Task | null> {
    const raw = await this.prisma.task.findUnique({ where: { id } })
    if (!raw) return null
    return Task.restore({
      id: raw.id,
      title: raw.title,
      description: raw.description ?? undefined,
      status: raw.status as TaskStatus,
      priority: raw.priority as TaskPriority,
      projectId: raw.projectId,
      assigneeId: raw.assigneeId ?? undefined,
      estimatedHours: raw.estimatedHours ?? undefined,
      aiPriorityScore: raw.aiPriorityScore ?? undefined,
      dueDate: raw.dueDate ?? undefined,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    })
  }

  async findByProjectId(projectId: string): Promise<Task[]> {
    const rows = await this.prisma.task.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
    })
    return rows.map(raw => Task.restore({
      id: raw.id,
      title: raw.title,
      description: raw.description ?? undefined,
      status: raw.status as TaskStatus,
      priority: raw.priority as TaskPriority,
      projectId: raw.projectId,
      assigneeId: raw.assigneeId ?? undefined,
      estimatedHours: raw.estimatedHours ?? undefined,
      aiPriorityScore: raw.aiPriorityScore ?? undefined,
      dueDate: raw.dueDate ?? undefined,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    }))
  }

  async findSimilarCompleted(title: string, projectId: string): Promise<Task[]> {
    const words = title.split(' ').filter(w => w.length > 3)
    const rows = await this.prisma.task.findMany({
      where: {
        projectId,
        status: 'done',
        OR: words.map(word => ({
          title: { contains: word, mode: 'insensitive' as const },
        })),
      },
      take: 5,
    })
    return rows.map(raw => Task.restore({
      id: raw.id,
      title: raw.title,
      description: raw.description ?? undefined,
      status: raw.status as TaskStatus,
      priority: raw.priority as TaskPriority,
      projectId: raw.projectId,
      assigneeId: raw.assigneeId ?? undefined,
      estimatedHours: raw.estimatedHours ?? undefined,
      aiPriorityScore: raw.aiPriorityScore ?? undefined,
      dueDate: raw.dueDate ?? undefined,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    }))
  }

  async save(task: Task): Promise<void> {
    const data = task.toJSON()
    await this.prisma.task.create({ data })
  }

  async update(task: Task): Promise<void> {
    const data = task.toJSON()
    await this.prisma.task.update({
      where: { id: data.id },
      data: {
        title: data.title,
        status: data.status,
        priority: data.priority,
        estimatedHours: data.estimatedHours,
        aiPriorityScore: data.aiPriorityScore,
        updatedAt: data.updatedAt,
      },
    })
  }

  async delete(id: string): Promise<void> {
    await this.prisma.task.delete({ where: { id } })
  }
}
