
import { Storage } from '@google-cloud/storage'

const GCS_SERVICE_ACCOUNT = JSON.parse(process.env.GCS_SERVICE_ACCOUNT!)
const PROJECT_ID = GCS_SERVICE_ACCOUNT.project_id
const BUCKET_NAME = `${process.env.GCS_BUCKET_NAME}`
const GCS_FOLDER = process.env.GCS_FOLDER_PATH
const storage = new Storage({
  projectId: PROJECT_ID,
  credentials: {
    client_email: GCS_SERVICE_ACCOUNT.client_email,
    private_key: GCS_SERVICE_ACCOUNT.private_key
  }
})

const randomFileName = () => {
  const now = new Date()
  const ran = Math.floor(Math.random() * 100)
  let result = `${ran}${+now}`
  result = parseInt(result).toString(16)

  return result
}

const uploadLogic = (file: { originalname: string, buffer: Buffer }) =>
  new Promise((resolve, reject) => {
    const { originalname, buffer } = file
    const fileName = originalname.split('.')
    const extension = fileName[fileName.length - 1]
    const name = `${GCS_FOLDER}/${randomFileName()}.${extension}`
    const bucket = storage.bucket(BUCKET_NAME)
    const blob = bucket.file(name)
    const blobStream = blob.createWriteStream({
      resumable: false
    })
    const obj: number[] = Object.values(buffer)
    const buffers = Buffer.from(obj)
    blobStream
      .on('finish', () => {
        const publicUrl = `https://storage.googleapis.com/${BUCKET_NAME}/${name}`
        resolve({
          publicUrl,
          name
        })
      })
      .on('error', (err) => {
        reject(err)
      })
      .end(buffers)
  })

type UploadResult = {
  publicUrl: string
  name: string
}

const uploadLogicBuffer = (buffer: Buffer, fileType: string): Promise<UploadResult> =>
  new Promise((resolve, reject) => {
    const fileExtension = fileType === 'pdf' ? '.pdf' : '.jpg'
    const name = `${GCS_FOLDER}/${randomFileName()}${fileExtension}`
    const bucket = storage.bucket(BUCKET_NAME)
    const blob = bucket.file(name)
    const blobStream = blob.createWriteStream({
      resumable: false,
      contentType: fileType === 'pdf' ? 'application/pdf' : 'image/jpeg'
    })

    blobStream
      .on('finish', () => {
        const publicUrl = `https://storage.googleapis.com/${BUCKET_NAME}/${name}`
        resolve({
          publicUrl,
          name
        })
      })
      .on('error', (err) => {
        reject(err)
      })
      .end(buffer)
  })
export { uploadLogicBuffer, uploadLogic }
export default uploadLogic
