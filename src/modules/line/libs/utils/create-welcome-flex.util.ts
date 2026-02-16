import { type FlexMessage } from '@line/bot-sdk'

const POSTBACK_REGISTER = 'register'

export function createWelcomeFlex (): FlexMessage {
  return {
    type: 'flex' as const,
    altText: 'ยินดีต้อนรับ กดปุ่มเริ่มใช้งานเพื่อสมัคร',
    contents: {
      type: 'bubble' as const,
      header: {
        type: 'box',
        layout: 'vertical',
        contents: [{
          type: 'text',
          text: 'ยินดีต้อนรับ',
          weight: 'bold',
          size: 'xl',
          color: '#FFFFFF'
        }],
        backgroundColor: '#00B900',
        paddingAll: '20px'
      },
      body: {
        type: 'box',
        layout: 'vertical',
        contents: [
          {
            type: 'text',
            text: 'ขอบคุณที่เพิ่มเราเป็นเพื่อนค่ะ',
            wrap: true,
            size: 'md',
            margin: 'md'
          },
          {
            type: 'text',
            text: 'กดปุ่มด้านล่างเพื่อสมัครและเริ่มใช้งาน',
            wrap: true,
            size: 'sm',
            color: '#666666',
            margin: 'xs'
          }
        ]
      },
      footer: {
        type: 'box',
        layout: 'vertical',
        paddingAll: '16px',
        contents: [{
          type: 'button',
          style: 'primary',
          height: 'md',
          action: {
            type: 'postback',
            label: 'เริ่มใช้งาน',
            data: POSTBACK_REGISTER
          }
        }]
      }
    }
  }
}

export function isRegisterPostback (data: string): boolean {
  return data === POSTBACK_REGISTER
}
