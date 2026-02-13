import { createLineClient } from '../../libs/line-client'
import { prisma } from '@prisma/index'

export type RegisterFromLineResult = {
  displayName: string | null
}

export class RegisterService {
  private lineClient = createLineClient()

  /**
   * ดึง profile จาก LINE แล้วสร้างหรืออัพเดท User
   * @param lineUserId LINE User ID จาก event.source.userId
   */
  async execute (lineUserId: string): Promise<RegisterFromLineResult> {
    const profile = await this.lineClient.getProfile(lineUserId)

    await prisma.user.upsert({
      where: { lineUserId },
      create: {
        lineUserId,
        displayName: profile.displayName ?? null,
        pictureUrl: profile.pictureUrl ?? null,
        hasPackage: false
      },
      update: {
        displayName: profile.displayName ?? undefined,
        pictureUrl: profile.pictureUrl ?? undefined
      }
    })

    return {
      displayName: profile.displayName ?? null
    }
  }
}
