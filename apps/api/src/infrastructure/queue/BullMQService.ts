import { Queue } from 'bullmq'
import IORedis from 'ioredis'
import { IQueueService } from '../../application/use-cases/CreateTask/CreateTaskUseCase'
import { logger } from '../../shared/utils/logger'

export class BullMQService implements IQueueService {
  private queues: Map<string, Queue> = new Map()
  private connection: IORedis

  constructor(redisUrl: string) {
    this.connection = new IORedis(redisUrl, {
      maxRetriesPerRequest: null,
    })
  }

  private getQueue(name: string): Queue {
    if (!this.queues.has(name)) {
      this.queues.set(
        name,
        new Queue(name, {
          connection: this.connection,
          defaultJobOptions: {
            attempts: 3,
            backoff: { type: 'exponential', delay: 2000 },
            removeOnComplete: 100,
            removeOnFail: 50,
          },
        })
      )
    }
    return this.queues.get(name)!
  }

  async add(jobName: string, data: unknown): Promise<void> {
    const queueName = jobName.split(':')[0]
    const queue = this.getQueue(queueName)
    await queue.add(jobName, data)
    logger.info({ jobName, queueName }, 'Job enqueued')
  }
}
