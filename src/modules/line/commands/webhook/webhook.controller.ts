import Elysia, { t } from 'elysia'
import { WebhookService } from './webhook.service'
import { WebhookModel } from './webhook.model'
import { verifyLineSignature } from '@/libs/line/verify-signature'
import { UserRepository } from '@/repositories/user.repository'
import { RegisterService } from '../register/register.service'
import { CheckPackageService } from '../check-package/check-package.service'
import { UploadService } from '@/modules/upload/commands/upload.service'
import { createLineClient } from '../../libs/line-client'

export const WebhookHttpController = new Elysia({ name: 'WebhookHttpController' })
  .onParse(async ({ request, headers, set }) => {
    const sig = headers['x-line-signature'] as string | undefined
    if (sig) {
      const raw = await request.text()
      if (!verifyLineSignature(raw, sig)) {
        set.status = 401
        return { error: 'Invalid signature' }
      }
      return JSON.parse(raw)
    }
  })
  .post('/webhook', async ({ body }) => {
    const svc = new WebhookService(
      new UserRepository(),
      createLineClient(),
      new RegisterService(new UserRepository(), createLineClient()),
      new CheckPackageService(new UserRepository()),
      new UploadService()
    )
    await svc.execute(body as WebhookModel.body)
    return { message: 'success' }
  }, {
    body: WebhookModel.body,
    headers: t.Object({
      'x-line-signature': t.Optional(t.String())
    }),
    detail: {
      summary: 'LINE Webhook',
      description: 'รับ webhook จาก LINE'
    },
    response: {
      200: WebhookModel.response
    }
  })
