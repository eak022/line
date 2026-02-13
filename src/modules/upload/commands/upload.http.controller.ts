import Elysia from 'elysia'
import { UploadModel } from './upload.model'
import { UploadService } from './upload.service'

export const UploadHttpController = new Elysia({ name: 'UploadHttpController' })
  .post(
    '/', async ({ body }) => {
      const service = new UploadService()
      const result = await service.execute(body as UploadModel.body)
      return { message: 'success', data: result }
    }, {
      detail: {
        summary: 'Upload',
        description: 'Upload',
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: UploadModel.body
            }
          }
        }
      },
      response: {
        201: UploadModel.response
      }
    }
  )
