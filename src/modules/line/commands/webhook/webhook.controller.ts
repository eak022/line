import Elysia, { t } from 'elysia'
import { WebhookService } from './webhook.service'
import { WebhookModel } from './webhook.model'
import { verifyLineSignature } from '@/libs/line/verify-signature'

export const WebhookHttpController = new Elysia({ name: 'WebhookHttpController' })
  .onParse(async ({ request, headers, set }) => {
    const signature = headers['x-line-signature'] as string | undefined
    if (signature) {
      const rawBody = await request.text()
      if (!verifyLineSignature(rawBody, signature)) {
        set.status = 401
        return { error: 'Invalid signature' }
      }
      return JSON.parse(rawBody)
    }
  })
  .post('/webhook', async ({ body }) => {
    const service = new WebhookService()
    await service.execute(body as WebhookModel.body)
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
