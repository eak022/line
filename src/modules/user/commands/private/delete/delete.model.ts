import { CommonResponseModel } from '@/libs/common/model.common'
import { t } from 'elysia'

export namespace DeleteUserModel {

  export const params = t.Object({
    id: t.Number({ description: 'The user ID' })
  })
  export type params = typeof params.static

  export const successResponse = t.Composite([
    CommonResponseModel
  ])
  export type successResponse = typeof successResponse.static
}
