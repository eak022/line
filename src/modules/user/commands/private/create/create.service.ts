import { type CreateUserModel } from './create.model'
import { type CommonResponseModel } from '@/libs/common/model.common'
import { BadRequestError } from '@/libs/middlewares/error-handler/domain'
import { type UserRepository } from '@/repositories/user.repository'

export class CreateUserService {
  constructor (
    private readonly userRepository: UserRepository
  ) {}

  async create (body: CreateUserModel.request): Promise<CommonResponseModel> {
    const existing = await this.userRepository.findFirst({
      where: {
        lineUserId: body.lineUserId,
        deletedAt: null
      }
    })
    if (existing) {
      throw new BadRequestError('มี Line User นี้แล้ว')
    }

    await this.userRepository.create({
      data: {
        lineUserId: body.lineUserId,
        displayName: body.displayName ?? null,
        pictureUrl: body.pictureUrl ?? null,
        hasPackage: body.hasPackage ?? false,
        isActive: body.isActive ?? true
      }
    })

    return { message: 'success' }
  }
}
