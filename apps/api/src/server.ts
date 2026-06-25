import Fastify from 'fastify'
import cors from '@fastify/cors'
import jwt from '@fastify/jwt'
import { AppError } from './shared/errors/AppError'
import { logger } from './shared/utils/logger'

const app = Fastify({ logger: false })

app.register(cors, { origin: 'http://localhost:3000' })
app.register(jwt, { secret: process.env.JWT_SECRET ?? 'dev-secret-32-characters-minimum' })

app.get('/health', async () => ({
  status: 'ok',
  timestamp: new Date().toISOString(),
  service: 'flowmind-api',
}))

app.setErrorHandler((error, _request, reply) => {
  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({
      error: error.code,
      message: error.message,
    })
  }

  logger.error(error)
  return reply.status(500).send({
    error: 'INTERNAL_SERVER_ERROR',
    message: 'Something went wrong',
  })
})

const start = async () => {
  try {
    const port = Number(process.env.PORT ?? 3001)
    await app.listen({ port, host: '0.0.0.0' })
    logger.info(`Server running on http://localhost:${port}`)
  } catch (err) {
    logger.error(err)
    process.exit(1)
  }
}

start()
