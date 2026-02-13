import { Client } from '@line/bot-sdk'
import { env } from '@/libs/config/env'

/**
 * สร้าง LINE Client instance
 */
export function createLineClient(): Client {
  return new Client({
    channelAccessToken: env.LINE_CHANNEL_TOKEN
  })
}
