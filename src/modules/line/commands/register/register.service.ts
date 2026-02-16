import { createLineClient } from '../../libs/line-client'
import { type UserRepository } from '@/repositories/user.repository'
import { type PrismaTransactionalClient } from '@/libs/types/prisma-transaction-client.type'
import { Client } from '@line/bot-sdk'

export type RegisterResult = {
  displayName: string | null
}

export class RegisterService {
  constructor (
    private readonly userRepository: UserRepository,
    private readonly lineClient: Client
  ) {}

  async execute (
    lineId: string,
    tx?: PrismaTransactionalClient
  ): Promise<RegisterResult> {
    const profile = await this.lineClient.getProfile(lineId)

    await this.userRepository.upsert(
      {
        where: { lineUserId: lineId },
        create: {
          lineUserId: lineId,
          displayName: profile.displayName ?? null,
          pictureUrl: profile.pictureUrl ?? null,
          hasPackage: false
        },
        update: {
          displayName: profile.displayName ?? undefined,
          pictureUrl: profile.pictureUrl ?? undefined
        }
      },
      tx
    )

    return {
      displayName: profile.displayName ?? null
    }
  }
}
