import { type LoginModel } from './login.model'
import { BadRequestError } from '@/libs/middlewares/error-handler/domain'
import { type UserRepository } from '@/repositories/user.repository'
import { type AuthService } from '@/modules/auth/auth.service'

export class LoginService {
  constructor (
    private readonly userRepository: UserRepository,
    private readonly authService: AuthService
  ) {}

  async create (_body: LoginModel.request): Promise<LoginModel.response> {
    // โปรเจกต์นี้ใช้ User จาก LINE เท่านั้น (ไม่มี email/password)
    throw new BadRequestError('ระบบสมัครผ่าน LINE OA เท่านั้น กรุณาเพิ่มบอทเป็นเพื่อนเพื่อใช้งาน')
  }
}
