import { t } from 'elysia'

export namespace LoginModel {
  export const request = t.Object({
    email: t.String(),
    password: t.String()
  })
  const UserSchema = t.Object({
    id: t.Number(),
    fullName: t.String(),
    email: t.String(),
    isActive: t.Boolean()
  })

  export type request = typeof request.static

  export const response = t.Composite([
    t.Object({
      accessToken: t.String(),
      refreshToken: t.String(),
      expireIn: t.Any(),
      user: UserSchema
    })
  ])
  export type response = typeof response.static
}
