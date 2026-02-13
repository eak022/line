import Elysia from 'elysia'
import { CommonResponseModel } from '@/libs/common/model.common'
import { CreateUserService } from './create.service'
import { UserRepository } from '@/repositories/user.repository'
import { CreateUserModel } from './create.model'
import { UserAuthGuard } from '@/libs/guards/user.guard'

export const CreateUserHttpController = new Elysia({ name: 'CreateUserHttpController' })
  .use(UserAuthGuard)
  .post('/', async ({ body }) => {
    const service = new CreateUserService(
      new UserRepository()
    )
    const result = await service.create(body)
    return result
  }, {
    body: CreateUserModel.request,
    detail: {
      summary: 'Create User',
      description: 'Create User'
    },
    auth: true,
    response: {
      200: CommonResponseModel
    }
  })
