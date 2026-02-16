import { type WebhookEvent, type MessageEvent, type ImageEventMessage, type FileEventMessage, type FollowEvent, type TextEventMessage, type PostbackEvent, type Client } from '@line/bot-sdk'
import { type WebhookModel } from './webhook.model'
import { type RegisterService } from '../register/register.service'
import { type CheckPackageService } from '../check-package/check-package.service'
import { type UploadService } from '@/modules/upload/commands/upload.service'
import { downloadMessageContent } from '../../libs/utils/download-message-content.util'
import { createUploadSuccessFlex } from '../../libs/utils/create-upload-success-flex.util'
import { createWelcomeFlex, isRegisterPostback } from '../../libs/utils/create-welcome-flex.util'
import { type UserRepository } from '@/repositories/user.repository'
import { prisma } from '@prisma/index'

const NO_PACKAGE_MESSAGE = 'คุณยังไม่มีแพ็คเกจใช้งานนะจ้ะ กรุณาสมัครแพ็คเกจก่อนส่งรูปหรือไฟล์จ้ะ'
const REGISTER_SUCCESS_MESSAGE = 'สมัครสำเร็จค่ะ ส่งรูปหรือไฟล์มาได้เลย (ต้องมีแพ็คเกจก่อนอัพโหลดนะคะ)'

export class WebhookService {
  constructor (
    private readonly userRepository: UserRepository,
    private readonly lineClient: Client,
    private readonly registerService: RegisterService,
    private readonly checkPackageService: CheckPackageService,
    private readonly uploadService: UploadService
  ) {}

  async execute (body: WebhookModel.body) {
    await Promise.all(body.events.map((e) => this.run(e)))
  }

  private async run (e: WebhookEvent) {
    if (e.type === 'follow') {
      await this.onFollow(e as FollowEvent)
      return
    }
    if (e.type === 'postback') {
      await this.onPostback(e as PostbackEvent)
      return
    }
    if (e.type !== 'message') return

    const msg = e as MessageEvent
    const m = msg.message

    if (m.type === 'image') {
      await this.onImage(msg, m as ImageEventMessage)
    } else if (m.type === 'file') {
      await this.onFile(msg, m as FileEventMessage)
    } else if (m.type === 'text') {
      await this.onText(msg, m as TextEventMessage)
    }
  }

  private async onFollow (e: FollowEvent) {
    if (e.source.type !== 'user') return
    if (e.replyToken) {
      await this.lineClient.replyMessage(e.replyToken, createWelcomeFlex())
    }
  }

  private async onPostback (e: PostbackEvent) {
    if (e.source.type !== 'user' || !e.replyToken) return
    if (!isRegisterPostback(e.postback.data)) return

    const lineId = e.source.userId
    await prisma.$transaction(async (tx) => {
      const user = await this.userRepository.findFirst(
        { where: { lineUserId: lineId, deletedAt: null } },
        tx
      )
      if (!user) {
        await this.registerService.execute(lineId, tx)
      }
    })
    await this.lineClient.replyMessage(e.replyToken, {
      type: 'text',
      text: REGISTER_SUCCESS_MESSAGE
    })
  }

  private async isRegistered (lineId: string): Promise<boolean> {
    const user = await this.userRepository.findFirst({
      where: { lineUserId: lineId, deletedAt: null }
    })
    return user != null
  }

  private async onText (msg: MessageEvent, _m: TextEventMessage) {
    if (!msg.replyToken || msg.source.type !== 'user') return

    const ok = await this.isRegistered(msg.source.userId)
    if (!ok) {
      await this.lineClient.replyMessage(msg.replyToken, createWelcomeFlex())
      return
    }
    await this.lineClient.replyMessage(msg.replyToken, {
      type: 'text',
      text: 'รับข้อความแล้วค่ะ ส่งรูปหรือไฟล์มาได้เลย เราจะอัพโหลดขึ้น Cloud ให้ (ต้องมีแพ็คเกจก่อนนะคะ)'
    })
  }

  private async onImage (msg: MessageEvent, image: ImageEventMessage) {
    if (!msg.replyToken || msg.source.type !== 'user') return

    const ok = await this.isRegistered(msg.source.userId)
    if (!ok) {
      await this.lineClient.replyMessage(msg.replyToken, createWelcomeFlex())
      return
    }

    const hasPkg = await this.checkPackageService.execute(msg.source.userId)
    if (!hasPkg) {
      await this.lineClient.replyMessage(msg.replyToken, {
        type: 'text',
        text: NO_PACKAGE_MESSAGE
      })
      return
    }

    try {
      const buf = await downloadMessageContent(this.lineClient, image.id)
      const file = new File([new Uint8Array(buf)], `${image.id}.jpg`, { type: 'image/jpeg' })
      const res = await this.uploadService.execute({ file }) as { publicUrl: string, name: string }
      const flex = createUploadSuccessFlex('image', res.publicUrl, file.name, res.name)
      await this.lineClient.replyMessage(msg.replyToken, flex)
    } catch (err) {
      console.error('Error:', err)
      await this.lineClient.replyMessage(msg.replyToken, {
        type: 'text',
        text: 'เกิดข้อผิดพลาดในการอัพโหลดรูปภาพ'
      })
    }
  }

  private async onFile (msg: MessageEvent, file: FileEventMessage) {
    if (!msg.replyToken || msg.source.type !== 'user') return

    const ok = await this.isRegistered(msg.source.userId)
    if (!ok) {
      await this.lineClient.replyMessage(msg.replyToken, createWelcomeFlex())
      return
    }

    const hasPkg = await this.checkPackageService.execute(msg.source.userId)
    if (!hasPkg) {
      await this.lineClient.replyMessage(msg.replyToken, {
        type: 'text',
        text: NO_PACKAGE_MESSAGE
      })
      return
    }

    try {
      const buf = await downloadMessageContent(this.lineClient, file.id)
      const name = file.fileName ?? `${file.id}.bin`
      const data = new File([new Uint8Array(buf)], name, { type: 'application/octet-stream' })
      const res = await this.uploadService.execute({ file: data }) as { publicUrl: string, name: string }
      const flex = createUploadSuccessFlex('file', res.publicUrl, data.name, res.name)
      await this.lineClient.replyMessage(msg.replyToken, flex)
    } catch (err) {
      console.error('Error:', err)
      await this.lineClient.replyMessage(msg.replyToken, {
        type: 'text',
        text: 'เกิดข้อผิดพลาดในการอัพโหลดไฟล์'
      })
    }
  }
}
