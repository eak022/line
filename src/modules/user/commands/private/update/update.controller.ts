import Elysia from 'elysia'
import { UpdateUserModel } from './update.model'
import { CommonResponseModel } from '@/libs/common/model.common'
import { UpdateUserService } from './update.service'
import { UserAuthGuard } from '@/libs/guards/user.guard'
import { UserRepository } from '@/repositories/user.repository'

export const UpdateUserHttpController = new Elysia({ name: 'UpdateUserHttpController' })
  .use(UserAuthGuard)
  .put('/:id', async ({ body, params }) => {
    const service = new UpdateUserService(
      new UserRepository()
    )
    const result = await service.update(Number(params.id), body)
    return result
  }, {
    params: UpdateUserModel.params,
    body: UpdateUserModel.request,
    detail: {
      summary: 'Update User',
      description: 'Update User'
    },
    auth: true,
    response: {
      200: CommonResponseModel
    }
  })
