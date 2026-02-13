import crypto from 'crypto'
import { env } from '@/libs/config/env'

export function verifyLineSignature (
  body: string,
  signature: string
) {
  const hash = crypto
    .createHmac('SHA256', env.LINE_CHANNEL_SECRET)
    .update(body)
    .digest('base64')

  return hash === signature
}
