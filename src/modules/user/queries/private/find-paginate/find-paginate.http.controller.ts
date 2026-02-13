import Elysia from 'elysia'
import { FindUserPaginationModel } from './find-paginate.model'
import { UserAuthGuard } from '@/libs/guards/user.guard'
import { FindPaginateUserService } from './find-paginate.service'
import { UserRepository } from '@/repositories/user.repository'

const FindUserPaginateController = new Elysia({ name: 'FindUserPaginateController' })
  .use(UserAuthGuard)
  .get('/', async ({ query }) => {
    const service = new FindPaginateUserService(
      new UserRepository()
    )
    const result = await service.execute(query)

    return result
  }, {
    detail: {
      summary: 'Find User Paginate',
      description: 'Find User Paginate'
    },
    auth: true,
    query: FindUserPaginationModel.query,
    response: {
      200: FindUserPaginationModel.successResponse
    }
  })

export default FindUserPaginateController
