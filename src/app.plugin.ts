import { Elysia } from 'elysia'
import cors from '@elysiajs/cors'
import openapi from '@elysiajs/openapi'
import { logger } from '@tqman/nice-logger'
import { getCorsCredentialsFlag, getOrigins } from './libs/utils/cors.util'

const AppPlugin = new Elysia({ name: 'AppPlugin' })
  .use(cors({
    origin: getOrigins(),
    ...(getCorsCredentialsFlag() ? { credentials: true } : {}),
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS']
  }))
  .use(logger({
    withTimestamp: true,
    enabled: true,
    mode: 'live'
  }))
  .use(openapi({
    documentation: {
      // components: await OpenAPI.components,
      // paths: await OpenAPI.getPaths(),
      info: {
        title: 'Adaptive Food API',
        version: '1.0.0'
      },
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT'
          }
        }
      }
    }
  }))

export default AppPlugin
