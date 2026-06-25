import { Worker, Job } from 'bullmq'
import IORedis from 'ioredis'
import { EstimatorAgent } from './agents/EstimatorAgent'
import { BlockerDetectorAgent } from './agents/BlockerDetectorAgent'
import { logger } from '../../shared/utils/logger'

interface AiWorkerDeps {
  redisUrl: string
  openAiKey: string
  taskRepository: any
}

export class AiWorker {
  private worker: Worker

  constructor(deps: AiWorkerDeps) {
    const connection = new IORedis(deps.redisUrl, {
      maxRetriesPerRequest: null,
    })

    const estimatorAgent = new EstimatorAgent(deps.openAiKey, deps.taskRepository)
    const blockerAgent = new BlockerDetectorAgent(deps.openAiKey, deps.taskRepository)

    this.worker = new Worker(
      'ai',
      async (job: Job) => {
        logger.info({ jobName: job.name, jobId: job.id }, 'Processing job')

        if (job.name === 'ai:estimate-task') {
          return await estimatorAgent.execute(job.data)
        }

        if (job.name === 'ai:reprioritize-project') {
          return await blockerAgent.execute(job.data.projectId)
        }

        logger.warn({ jobName: job.name }, 'Unknown job type')
      },
      {
        connection,
        concurrency: 3,
      }
    )

    this.worker.on('completed', (job) => {
      logger.info({ jobId: job.id, jobName: job.name }, 'Job completed')
    })

    this.worker.on('failed', (job, error) => {
      logger.error({ jobId: job?.id, jobName: job?.name, error }, 'Job failed')
    })
  }

  async close() {
    await this.worker.close()
  }
}
