import OpenAI from 'openai'
import { ITaskRepository } from '../../../domain/repositories/ITaskRepository'
import { logger } from '../../../shared/utils/logger'

interface BlockerInsight {
  taskId: string
  title: string
  issue: string
  suggestion: string
}

interface BlockerOutput {
  insights: BlockerInsight[]
  summary: string
}

export class BlockerDetectorAgent {
  private client: OpenAI

  constructor(
    apiKey: string,
    private taskRepository: ITaskRepository
  ) {
    this.client = new OpenAI({ apiKey })
  }

  async execute(projectId: string): Promise<BlockerOutput> {
    const tasks = await this.taskRepository.findByProjectId(projectId)

    if (tasks.length === 0) {
      return { insights: [], summary: 'Nenhuma tarefa encontrada.' }
    }

    const board = tasks
      .map(t => {
        const daysSinceUpdate = Math.floor(
          (Date.now() - t.updatedAt.getTime()) / (1000 * 60 * 60 * 24)
        )
        return `ID: ${t.id} | "${t.title}" | Status: ${t.status} | Sem atualização há ${daysSinceUpdate} dias | Assignee: ${t.assigneeId ?? 'ninguém'}`
      })
      .join('\n')

    const prompt = `Você é um agente de detecção de bloqueios em projetos de software.

Board atual:
${board}

Identifique tarefas problemáticas: paradas há mais de 3 dias, sem responsável, ou em risco.
Responda APENAS com JSON válido, sem markdown:
{
  "insights": [
    {
      "taskId": "<id>",
      "title": "<título>",
      "issue": "<problema identificado>",
      "suggestion": "<ação sugerida>"
    }
  ],
  "summary": "<resumo geral do board em português>"
}`

    const response = await this.client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
    })

    const content = response.choices[0].message.content ?? '{}'

    try {
      const result = JSON.parse(content) as BlockerOutput
      logger.info({ projectId, insightsCount: result.insights.length }, 'BlockerDetectorAgent completed')
      return result
    } catch {
      logger.warn({ projectId }, 'BlockerDetectorAgent parse failed')
      return { insights: [], summary: 'Erro ao analisar o board.' }
    }
  }
}
