import { CommonResponseModel } from '@/libs/common/model.common'
import { t } from 'elysia'

export namespace UploadModel {
  export const body = t.Object({
    file: t.File()
  }, {
    multiFile: false,
    contentType: 'multipart/form-data'
  })
  export type body = typeof body.static

  export const response = t.Composite([
    CommonResponseModel,
    t.Object({
      data: t.Object({
        fileUrl: t.String(),
        filePath: t.String(),
        fileType: t.Union([t.String(), t.Null()]),
        originalName: t.String()
      })
    })
  ])
  export type response = typeof response.static
}
