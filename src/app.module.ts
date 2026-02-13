import Elysia from 'elysia'
import AuthModule from './modules/auth/auth.module'
import UploadModule from './modules/upload/upload.module'
import UserModule from './modules/user/user.module'
import LineModule from './modules/line/line.module'

const AppModule = new Elysia({ name: 'AppModule', prefix: '/api' })

  .use(UploadModule)

  // Auth
  .use(AuthModule)

// User
  .use(UserModule)

  // LINE
  .use(LineModule)

export default AppModule
