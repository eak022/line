import { type FlexMessage } from '@line/bot-sdk'

export function createUploadSuccessFlex (
  type: 'image' | 'file',
  url: string,
  name: string,
  path: string
): FlexMessage {
  return {
    type: 'flex' as const,
    altText: `อัพโหลด${type === 'image' ? 'รูปภาพ' : 'ไฟล์'}สำเร็จ`,
    contents: {
      type: 'bubble' as const,
      header: {
        type: 'box',
        layout: 'vertical',
        contents: [{
          type: 'text',
          text: '✅ อัพโหลดสำเร็จ',
          weight: 'bold',
          size: 'xl',
          color: '#FFFFFF'
        }],
        backgroundColor: '#00C300',
        paddingAll: '20px'
      },
      body: {
        type: 'box',
        layout: 'vertical',
        contents: [
          {
            type: 'text',
            text: type === 'image' ? 'รูปภาพ' : 'ไฟล์',
            weight: 'bold',
            size: 'lg',
            margin: 'md'
          },
          {
            type: 'text',
            text: name,
            wrap: true,
            color: '#666666',
            size: 'sm',
            margin: 'sm'
          },
          { type: 'separator', margin: 'xl' },
          {
            type: 'box',
            layout: 'vertical',
            margin: 'lg',
            paddingAll: '12px',
            backgroundColor: '#F5F5F5',
            cornerRadius: '8px',
            contents: [{
              type: 'button',
              style: 'primary',
              height: 'md',
              action: {
                type: 'uri',
                label: 'ดูไฟล์',
                uri: url
              }
            }]
          }
        ]
      },
      footer: {
        type: 'box',
        layout: 'vertical',
        paddingAll: '12px',
        contents: [{
          type: 'text',
          text: `Path: ${path}`,
          size: 'xs',
          color: '#999999',
          wrap: true
        }]
      }
    }
  }
}
