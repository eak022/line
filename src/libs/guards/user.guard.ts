import { Elysia } from 'elysia'
import { jwt } from '@elysiajs/jwt'
import { UnauthorizedError } from '../middlewares/error-handler/domain'
import { AuthService } from '@/modules/auth/auth.service'

export const UserAuthGuard = new Elysia({ name: 'UserAuthMacro' })
  .use(jwt({
    name: 'jwt',
    secret: process.env.JWT_SECRET || 'your-secret-key'
  }))
  .macro({
    auth: {
      async resolve ({ request: { headers }, jwt }) {
        const authHeader = headers.get('authorization')

        if (!authHeader) {
          throw new UnauthorizedError('Missing Authorization header')
        }

        const [type, token] = authHeader.split(' ')

        if (type !== 'Bearer' || !token) {
          throw new UnauthorizedError('Invalid Authorization format')
        }

        const authService = new AuthService(jwt)
        const payload = await authService.verifyAccessToken(token)

        return {
          user: payload
        }
      }
    }
  })
