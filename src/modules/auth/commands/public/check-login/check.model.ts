import { t } from 'elysia'

export namespace CheckLoginModel {
  export const request = t.Object({
    email: t.String()
  })
  export type request = typeof request.static

  export const successResponse = t.Composite([
    t.Object({
      isConfirm: t.Boolean()
    })
  ])
  export type successResponse = typeof successResponse.static
}
