import { type CheckLoginModel } from './check.model'
import { BadRequestError } from '@/libs/middlewares/error-handler/domain'
import { type UserRepository } from '@/repositories/user.repository'
import { NotFoundError } from 'elysia'

export class CreateLoginService {
  constructor (
    private readonly userRepository: UserRepository
  ) {}

  async create (body: CheckLoginModel.request): Promise<CheckLoginModel.successResponse> {
    const userData = await this.userRepository.findFirst({
      where: {
        email: body?.email
      },
      select: {
        isActive: true,
        emailVerified: true
      }
    })
    if (!userData) {
      throw new NotFoundError('ไม่พบผู้ใช้')
    }
    if (userData.isActive === false) {
      throw new BadRequestError('ผู้ใช้บริการถูกปิดใช้งาน')
    }

    return { isConfirm: userData.emailVerified }
  }
}
