import { type UpdateUserModel } from './update.model'
import { type CommonResponseModel } from '@/libs/common/model.common'
import { NotFoundError } from 'elysia'
import { type UserRepository } from '@/repositories/user.repository'

export class UpdateUserService {
  constructor (
    private readonly userRepository: UserRepository
  ) {}

  async update (
    id: number,
    body: UpdateUserModel.request
  ): Promise<CommonResponseModel> {
    const user = await this.userRepository.findFirst({
      where: {
        id,
        deletedAt: null
      }
    })
    if (!user) {
      throw new NotFoundError('ไม่พบผู้ใช้')
    }

    await this.userRepository.update({
      where: { id },
      data: {
        displayName: body.displayName ?? user.displayName,
        pictureUrl: body.pictureUrl ?? user.pictureUrl,
        hasPackage: body.hasPackage ?? user.hasPackage,
        isActive: body.isActive ?? user.isActive
      }
    })

    return { message: 'success' }
  }
}
