export interface UserVO {
  id: number
  name: string
  nickName?: string
  phone?: string
  avatar?: string
  roleName?: string
  status: 0 | 1
  createTime?: string
  updateTime?: string
}

export interface UserPageParams {
  page?: number
  size?: number
  keyword?: string
}

export interface UserPageResult {
  records: UserVO[]
  total: number
  current: number
  size: number
}

export interface UserDetailResult {
  user: UserVO
}

export interface UserCreatePayload {
  name: string
  password: string
  nickName?: string
  phone?: string
  avatar?: string
  roleName?: string
  status?: 0 | 1
}

export interface UserUpdatePayload extends Partial<UserCreatePayload> {
  id: number
}

export interface UserCreateResult {
  id: number
}
