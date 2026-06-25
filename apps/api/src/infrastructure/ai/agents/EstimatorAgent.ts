import OpenAI from 'openai'
import { ITaskRepository } from '../../../domain/repositories/ITaskRepository'
import { logger } from '../../../shared/utils/logger'

interface EstimatorInput {
  taskId: string
  title: string
  description?: string
  projectId: string
}

interface EstimatorOutput {
  estimatedHours: number
  priorityScore: number
  reasoning: string
}

export class EstimatorAgent {
  private client: OpenAI

  constructor(
    apiKey: string,
    private taskRepository: ITaskRepository
  ) {
    this.client = new OpenAI({ apiKey })
  }

  async execute(input: EstimatorInput): Promise<EstimatorOutput> {
    const similarTasks = await this.taskRepository.findSimilarCompleted(
      input.title,
      input.projectId
    )

    const historicalContext = similarTasks.length > 0
      ? similarTasks
          .map(t => `- "${t.title}": ${t.estimatedHours}h`)
          .join('\n')
      : 'Nenhuma tarefa similar encontrada ainda.'

    const prompt = `Você é um agente de estimativa de tarefas de software.

Tarefa: "${input.title}"
${input.description ? `Descrição: ${input.description}` : ''}

Histórico de tarefas similares neste projeto:
${historicalContext}

Responda APENAS com JSON válido, sem markdown:
{
  "estimatedHours": <número entre 0.5 e 40>,
  "priorityScore": <número entre 0 e 100>,
  "reasoning": "<explicação curta em português>"
}`

    const response = await this.client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
    })

    const content = response.choices[0].message.content ?? '{}'

    try {
      const result = JSON.parse(content) as EstimatorOutput
      logger.info({ taskId: input.taskId, result }, 'EstimatorAgent completed')
      return result
    } catch {
      logger.warn({ taskId: input.taskId, content }, 'EstimatorAgent parse failed, using defaults')
      return { estimatedHours: 4, priorityScore: 50, reasoning: 'Estimativa padrão' }
    }
  }
}
