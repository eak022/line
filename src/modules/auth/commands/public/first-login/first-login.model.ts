import { t } from 'elysia'

export namespace FirstLoginModel {
  export const request = t.Object({
    email: t.String(),
    password: t.String(),
    confirmPassword: t.String()
  })
  export type request = typeof request.static
  const UserSchema = t.Object({
    id: t.Number(),
    fullName: t.String(),
    email: t.String(),
    isActive: t.Boolean()
  })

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
