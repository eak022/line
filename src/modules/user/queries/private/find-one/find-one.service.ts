
import { NotFoundError } from 'elysia'
import { type UserRepository } from '@/repositories/user.repository'

export class FindOneUserService {
  constructor (
    private readonly userRepository: UserRepository
  ) {}

  async execute (id: number) {
    const data = await this.userRepository.findFirst({
      where: {
        id,
        deletedAt: null
      },
      select: {
        id: true,
        lineUserId: true,
        displayName: true,
        pictureUrl: true,
        hasPackage: true,
        isActive: true,
        createdAt: true,
        updatedAt: true
      }
    })

    if (!data) {
      throw new NotFoundError('ไม่พบผู้ใช้')
    }

    return {
      id: data.id,
      lineUserId: data.lineUserId,
      displayName: data.displayName,
      pictureUrl: data.pictureUrl,
      hasPackage: data.hasPackage,
      isActive: data.isActive,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt
    }
  }
}
