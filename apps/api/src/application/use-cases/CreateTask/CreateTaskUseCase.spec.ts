import { describe, it, expect, vi, beforeEach } from 'vitest'
import { CreateTaskUseCase } from './CreateTaskUseCase'
import { Project } from '../../../domain/entities/Project'
import { ForbiddenError, NotFoundError, ValidationError } from '../../../shared/errors/AppError'

const mockTaskRepository = {
  save: vi.fn(),
  findById: vi.fn(),
  findByProjectId: vi.fn(),
  findSimilarCompleted: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
}

const mockProjectRepository = {
  findById: vi.fn(),
  findByOwnerId: vi.fn(),
  save: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
}

const mockQueueService = {
  add: vi.fn(),
}

const makeUseCase = () =>
  new CreateTaskUseCase(
    mockTaskRepository,
    mockProjectRepository,
    mockQueueService
  )

const makeProject = (ownerId = 'user-1') =>
  Project.restore({
    id: 'project-1',
    name: 'Test Project',
    status: 'active',
    ownerId,
    memberIds: [ownerId],
    createdAt: new Date(),
    updatedAt: new Date(),
  })

beforeEach(() => {
  vi.clearAllMocks()
})

describe('CreateTaskUseCase', () => {
  it('deve criar uma tarefa com sucesso', async () => {
    mockProjectRepository.findById.mockResolvedValue(makeProject())
    mockTaskRepository.save.mockResolvedValue(undefined)
    mockQueueService.add.mockResolvedValue(undefined)

    const result = await makeUseCase().execute({
      title: 'Implementar login',
      projectId: 'project-1',
      requesterId: 'user-1',
    })

    expect(result.title).toBe('Implementar login')
    expect(result.status).toBe('backlog')
    expect(result.aiJobQueued).toBe(true)
    expect(mockTaskRepository.save).toHaveBeenCalledTimes(1)
  })

  it('deve lançar ValidationError se título for vazio', async () => {
    await expect(
      makeUseCase().execute({
        title: '',
        projectId: 'project-1',
        requesterId: 'user-1',
      })
    ).rejects.toThrow(ValidationError)
  })

  it('deve lançar NotFoundError se projeto não existir', async () => {
    mockProjectRepository.findById.mockResolvedValue(null)

    await expect(
      makeUseCase().execute({
        title: 'Minha tarefa',
        projectId: 'projeto-inexistente',
        requesterId: 'user-1',
      })
    ).rejects.toThrow(NotFoundError)
  })

  it('deve lançar ForbiddenError se usuário não tiver acesso', async () => {
    mockProjectRepository.findById.mockResolvedValue(makeProject('outro-user'))

    await expect(
      makeUseCase().execute({
        title: 'Minha tarefa',
        projectId: 'project-1',
        requesterId: 'user-1',
      })
    ).rejects.toThrow(ForbiddenError)
  })

  it('deve criar tarefa mesmo se a fila cair', async () => {
    mockProjectRepository.findById.mockResolvedValue(makeProject())
    mockTaskRepository.save.mockResolvedValue(undefined)
    mockQueueService.add.mockRejectedValue(new Error('Redis down'))

    const result = await makeUseCase().execute({
      title: 'Tarefa resiliente',
      projectId: 'project-1',
      requesterId: 'user-1',
    })

    expect(result.taskId).toBeDefined()
    expect(result.aiJobQueued).toBe(false)
  })
})
