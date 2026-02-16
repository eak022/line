import { type UserRepository } from '@/repositories/user.repository'
import { type PrismaTransactionalClient } from '@/libs/types/prisma-transaction-client.type'

export class CheckPackageService {
  constructor (
    private readonly userRepository: UserRepository
  ) {}

  async execute (
    lineId: string,
    tx?: PrismaTransactionalClient
  ): Promise<boolean> {
    const user = await this.userRepository.findFirst(
      {
        where: { lineUserId: lineId, deletedAt: null },
        select: { hasPackage: true }
      },
      tx
    )
    return user?.hasPackage === true
  }
}
