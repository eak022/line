import { t } from 'elysia'
import { CommonPaginationModel, CommonPaginationResponseModel } from '@/libs/common/model.common'

const UserSchema = t.Object({
  id: t.Number(),
  lineUserId: t.String(),
  displayName: t.Nullable(t.String()),
  pictureUrl: t.Nullable(t.String()),
  hasPackage: t.Boolean(),
  isActive: t.Boolean()
})

export type UserSchema = typeof UserSchema.static

export namespace FindUserPaginationModel {
  export const query = t.Composite([
    CommonPaginationModel,
    t.Object({
      search: t.Optional(t.Union([t.String(), t.Null()])),
      hasPackage: t.Optional(t.Union([t.Boolean(), t.Null()])),
      status: t.Optional(t.Union([t.Boolean(), t.Null()]))
    })
  ])
  export type query = typeof query.static

  export const successResponse = t.Composite([
    CommonPaginationResponseModel,
    t.Object({
      data: t.Array(UserSchema)
    })
  ])
  export type successResponse = typeof successResponse.static
}
