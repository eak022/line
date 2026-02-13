import { type Client } from '@line/bot-sdk'

export async function downloadMessageContent (client: Client, messageId: string): Promise<Buffer> {
  const stream = await client.getMessageContent(messageId)
  const chunks: Uint8Array[] = []

  for await (const chunk of stream) {
    chunks.push(chunk)
  }

  return Buffer.concat(chunks)
}
