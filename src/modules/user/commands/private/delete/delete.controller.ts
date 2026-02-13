import Elysia from 'elysia'
import { DeleteUserModel } from './delete.model'
import { CommonResponseModel } from '@/libs/common/model.common'
import { DeleteUserService } from './delete.service'
import { UserAuthGuard } from '@/libs/guards/user.guard'
import { UserRepository } from '@/repositories/user.repository'

export const DeleteUserHttpController = new Elysia({ name: 'DeleteUserHttpController' })
  .use(UserAuthGuard)
  .delete('/:id', async ({ params }) => {
    const service = new DeleteUserService(
      new UserRepository()
    )
    const result = await service.update(Number(params.id))
    return result
  }, {
    params: DeleteUserModel.params,
    detail: {
      summary: 'Delete User',
      description: 'Delete User'
    },
    auth: true,
    response: {
      200: CommonResponseModel
    }
  })
