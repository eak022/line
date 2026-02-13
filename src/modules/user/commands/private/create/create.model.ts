import { CommonResponseModel } from '@/libs/common/model.common'
import { t } from 'elysia'

export namespace CreateUserModel {
  export const request = t.Object({
    lineUserId: t.String(),
    displayName: t.Optional(t.String()),
    pictureUrl: t.Optional(t.String()),
    hasPackage: t.Optional(t.Boolean()),
    isActive: t.Optional(t.Boolean())
  })
  export type request = typeof request.static

  export const successResponse = t.Composite([
    CommonResponseModel
  ])
  export type successResponse = typeof successResponse.static
}
