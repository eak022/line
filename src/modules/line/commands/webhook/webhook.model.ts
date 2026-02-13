import { t } from 'elysia'
import { CommonResponseModel } from '@/libs/common/model.common'

export namespace WebhookModel {
  export const body = t.Object({
    events: t.Array(t.Any())
  })
  export type body = typeof body.static

  export const response = t.Composite([
    CommonResponseModel
  ])
  export type response = typeof response.static
}
