import { t } from 'elysia'

export namespace RefreshModel {
  export const request = t.Object({
    refreshToken: t.String(),
    dbName: t.String()
  })
  export type request = typeof request.static

  export const response = t.Composite([
    t.Object({
      accessToken: t.String()
    })
  ])
  export type response = typeof response.static
}
