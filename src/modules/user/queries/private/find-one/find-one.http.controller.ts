import Elysia from 'elysia'
import { FindOneUserModel } from './find-one.model'
import { FindOneUserService } from './find-one.service'
import { UserAuthGuard } from '@/libs/guards/user.guard'
import { UserRepository } from '@/repositories/user.repository'

export const FindOneUserHttpController = new Elysia({ name: 'FindOneUserHttpController' })
  .use(UserAuthGuard)
  .get('/:id', async ({ params }) => {
    const service = new FindOneUserService(
      new UserRepository()
    )
    const result = await service.execute(Number(params.id))
    return result
  }, {
    params: FindOneUserModel.params,
    detail: {
      summary: 'Find One User',
      description: 'Fine One User'
    },
    auth: true,
    response: {
      200: FindOneUserModel.response
    }
  })
