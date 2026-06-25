import { FastifyInstance } from 'fastify'
import { TaskController } from '../controllers/TaskController'

export async function taskRoutes(
  app: FastifyInstance,
  controller: TaskController
) {
  app.addHook('onRequest', async (request) => {
    await request.jwtVerify()
  })

  app.post('/projects/:projectId/tasks', (req, reply) =>
    controller.create(req, reply)
  )
}
