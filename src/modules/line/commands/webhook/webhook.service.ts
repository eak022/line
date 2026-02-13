import { type WebhookEvent, type MessageEvent, type ImageEventMessage, type FileEventMessage, type FollowEvent, type TextEventMessage } from '@line/bot-sdk'
import { toUploadUtilFile } from '@/modules/upload/adapters/storage/gcs-storage'
import { uploadLogic } from '@/libs/utils/upload.util'
import { type WebhookModel } from './webhook.model'
import { createLineClient } from '../../libs/line-client'
import { downloadMessageContent } from '../../libs/utils/download-message-content.util'
import { createUploadSuccessFlex } from '../../libs/utils/create-upload-success-flex.util'
import { RegisterService } from '../register/register.service'
import { prisma } from '@prisma/index'

const NO_PACKAGE_MESSAGE = 'คุณยังไม่มีแพ็คเกจใช้งานนะจ้ะ กรุณาสมัครแพ็คเกจก่อนส่งรูปหรือไฟล์จ้ะ'
const WELCOME_FOLLOW = 'สวัสดีค่ะ ขอบคุณที่เพิ่มเราเป็นเพื่อนนะคะ ส่งข้อความ รูป หรือไฟล์มาครั้งแรกเพื่อสมัครใช้งานได้เลยค่ะ'

export class WebhookService {
  private lineClient = createLineClient()

  private registerService = new RegisterService()

  async execute (body: WebhookModel.body) {
    await Promise.all(body.events.map((event) => this.handleEvent(event)))
  }

  private async handleEvent (event: WebhookEvent) {
    if (event.type === 'follow') {
      await this.handleFollow(event as FollowEvent)
      return
    }
    if (event.type !== 'message') return

    const messageEvent = event as MessageEvent
    const message = messageEvent.message

    if (message.type === 'image') {
      await this.handleImage(messageEvent, message as ImageEventMessage)
    } else if (message.type === 'file') {
      await this.handleFile(messageEvent, message as FileEventMessage)
    } else if (message.type === 'text') {
      await this.handleText(messageEvent, message as TextEventMessage)
    }
  }

  private async handleFollow (event: FollowEvent) {
    if (event.source.type !== 'user') return
    if (event.replyToken) {
      await this.lineClient.replyMessage(event.replyToken, {
        type: 'text',
        text: WELCOME_FOLLOW
      })
    }
  }

  private async ensureRegistered (event: MessageEvent): Promise<void> {
    if (event.source.type !== 'user') return
    const lineUserId = event.source.userId
    const existing = await prisma.user.findFirst({
      where: { lineUserId, deletedAt: null }
    })
    if (!existing) {
      await this.registerService.execute(lineUserId)
    }
  }

  private async checkHasPackage (event: MessageEvent): Promise<boolean> {
    if (event.source.type !== 'user') return false
    const user = await prisma.user.findFirst({
      where: { lineUserId: event.source.userId, deletedAt: null },
      select: { hasPackage: true }
    })
    return user?.hasPackage === true
  }

  private async handleText (event: MessageEvent, _message: TextEventMessage) {
    if (!event.replyToken) return
    if (event.source.type !== 'user') return

    await this.ensureRegistered(event)
    await this.lineClient.replyMessage(event.replyToken, {
      type: 'text',
      text: 'รับข้อความแล้วค่ะ ส่งรูปหรือไฟล์มาได้เลย เราจะอัพโหลดขึ้น Cloud ให้ (ต้องมีแพ็คเกจก่อนนะคะ)'
    })
  }

  private async handleImage (event: MessageEvent, image: ImageEventMessage) {
    if (!event.replyToken) return

    await this.ensureRegistered(event)
    const hasPackage = await this.checkHasPackage(event)
    if (!hasPackage) {
      await this.lineClient.replyMessage(event.replyToken, {
        type: 'text',
        text: NO_PACKAGE_MESSAGE
      })
      return
    }

    try {
      const buffer = await downloadMessageContent(this.lineClient, image.id)
      const file = new File([new Uint8Array(buffer)], `${image.id}.jpg`, { type: 'image/jpeg' })
      const adaptedFile = await toUploadUtilFile(file)
      const result = await uploadLogic(adaptedFile) as { publicUrl: string, name: string }

      const flexMessage = createUploadSuccessFlex('image', result.publicUrl, adaptedFile.originalname, result.name)
      await this.lineClient.replyMessage(event.replyToken, flexMessage)
    } catch (error) {
      console.error('Error:', error)
      await this.lineClient.replyMessage(event.replyToken, {
        type: 'text',
        text: 'เกิดข้อผิดพลาดในการอัพโหลดรูปภาพ'
      })
    }
  }

  private async handleFile (event: MessageEvent, file: FileEventMessage) {
    if (!event.replyToken) return

    await this.ensureRegistered(event)
    const hasPackage = await this.checkHasPackage(event)
    if (!hasPackage) {
      await this.lineClient.replyMessage(event.replyToken, {
        type: 'text',
        text: NO_PACKAGE_MESSAGE
      })
      return
    }

    try {
      const buffer = await downloadMessageContent(this.lineClient, file.id)
      const fileName = file.fileName || `${file.id}.bin`
      const fileObj = new File([new Uint8Array(buffer)], fileName, { type: 'application/octet-stream' })
      const adaptedFile = await toUploadUtilFile(fileObj)
      const result = await uploadLogic(adaptedFile) as { publicUrl: string, name: string }

      const flexMessage = createUploadSuccessFlex('file', result.publicUrl, adaptedFile.originalname, result.name)
      await this.lineClient.replyMessage(event.replyToken, flexMessage)
    } catch (error) {
      console.error('Error:', error)
      await this.lineClient.replyMessage(event.replyToken, {
        type: 'text',
        text: 'เกิดข้อผิดพลาดในการอัพโหลดไฟล์'
      })
    }
  }
}
