import { t } from 'elysia'

export namespace FindOneUserModel {
  export const params = t.Object({
    id: t.Number({ description: 'The user ID' })
  })
  export type params = typeof params.static

  export const UserSchema = t.Object({
    id: t.Number(),
    lineUserId: t.String(),
    displayName: t.Nullable(t.String()),
    pictureUrl: t.Nullable(t.String()),
    hasPackage: t.Boolean(),
    isActive: t.Boolean(),
    createdAt: t.Date(),
    updatedAt: t.Date()
  })

  export const response = t.Composite([
    UserSchema
  ])
  export type response = typeof response.static
}
