export interface UserLoginType {
  username: string
  password: string
}

// 登录接口返回的用户信息（对接后端多角色改造后）
export interface UserType {
  id?: number
  username: string
  nickName?: string | null
  avatar?: string | null
  roles: string[]
}
