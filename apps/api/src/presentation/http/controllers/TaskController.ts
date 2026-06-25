import { FastifyRequest, FastifyReply } from 'fastify'
import { CreateTaskUseCase } from '../../../application/use-cases/CreateTask/CreateTaskUseCase'
import { BullMQService } from '../../../infrastructure/queue/BullMQService'
import { z } from 'zod'

const createTaskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  assigneeId: z.string().uuid().optional(),
  dueDate: z.string().datetime().optional(),
})

export class TaskController {
  constructor(
    private taskRepository: any,
    private projectRepository: any,
    private queueService: BullMQService
  ) {}

  async create(request: FastifyRequest, reply: FastifyReply) {
    const { projectId } = request.params as { projectId: string }
    const body = createTaskSchema.parse(request.body)
    const user = request.user as { sub: string }

    const useCase = new CreateTaskUseCase(
      this.taskRepository,
      this.projectRepository,
      this.queueService
    )

    const result = await useCase.execute({
      ...body,
      projectId,
      requesterId: user.sub,
      dueDate: body.dueDate ? new Date(body.dueDate) : undefined,
    })

    return reply.status(201).send(result)
  }
}
