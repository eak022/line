import { type Prisma } from '@prisma/index'
import { type FindUserPaginationModel } from './find-paginate.model'
import { type UserRepository } from '@/repositories/user.repository'

export class FindPaginateUserService {
  constructor (
    private readonly userRepository: UserRepository
  ) {}

  async execute (query: FindUserPaginationModel.query): Promise<FindUserPaginationModel.successResponse> {
    const where: Prisma.UserWhereInput = {
      deletedAt: null
    }

    if (query.search) {
      const search = query.search.trim()
      where.OR = [
        { lineUserId: { contains: search, mode: 'insensitive' } },
        { displayName: { contains: search, mode: 'insensitive' } }
      ]
    }

    if (query.hasPackage !== undefined && query.hasPackage !== null) {
      where.hasPackage = query.hasPackage
    }

    if (query.status !== undefined && query.status !== null) {
      where.isActive = query.status
    }

    const orderBy: Prisma.UserOrderByWithRelationInput = {}

    if (query.sortBy) {
      orderBy[query.sortBy as keyof Prisma.UserOrderByWithRelationInput]
        = query.sortOrder || 'asc'
    } else {
      orderBy.createdAt = 'desc'
    }

    const result = await this.userRepository.paginate(
      {
        where,
        orderBy,
        select: {
          id: true,
          lineUserId: true,
          displayName: true,
          pictureUrl: true,
          hasPackage: true,
          isActive: true
        }
      },
      {
        page: query.page || 1,
        limit: query.limit || 20
      }
    )

    const mappedData = result.data.map((data) => ({
      id: data.id,
      lineUserId: data.lineUserId,
      displayName: data.displayName,
      pictureUrl: data.pictureUrl,
      hasPackage: data.hasPackage,
      isActive: data.isActive
    }))

    return {
      message: 'success',
      totalPage: result.totalPage,
      page: result.page,
      limit: result.limit,
      count: result.count,
      data: mappedData
    }
  }
}
