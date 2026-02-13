import Elysia from 'elysia'
import { WebhookHttpController } from './commands/webhook/webhook.controller'

const LineModule = new Elysia({ name: 'LineModule', prefix: '/line' })
  .use(WebhookHttpController)

export default LineModule
