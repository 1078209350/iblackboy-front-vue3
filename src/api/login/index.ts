import request from '@/axios'
import type { UserType } from './types'

// 登录接口 - 对接后端 /api/auth/login (nginx 会去掉 /api 前缀)
export const loginApi = (data: { name: string; password: string }): Promise<IResponse<any>> => {
  return request.post({ url: '/api/auth/login', data })
}

// 登出接口 - 对接后端 /api/auth/logout
export const loginOutApi = (): Promise<IResponse> => {
  return request.post({ url: '/api/auth/logout' })
}

// 获取用户信息 - 对接后端 /api/auth/me（当前实现从 query 读 token，后续会改为 Authorization header）
export const getUserInfoApi = (token: string): Promise<IResponse<any>> => {
  return request.get({ url: '/api/auth/me', params: { token } })
}

// 注册接口 - 对接后端 /api/auth/register
export const registerApi = (data: { name: string; password: string; phone?: string }): Promise<IResponse<any>> => {
  return request.post({ url: '/api/auth/register', data })
}

// 保留原有接口结构，后续可根据需要调整
export const getUserListApi = ({ params }: AxiosConfig) => {
  return request.get<{
    code: string
    data: {
      list: UserType[]
      total: number
    }
  }>({ url: '/mock/user/list', params })
}

// 获取用户菜单/路由 - 对接后端 /api/user/menu，通过 token 获取该用户所有角色的菜单并集
export const getAdminRoleApi = (token: string): Promise<IResponse<AppCustomRouteRecordRaw[]>> => {
  return request.get({ url: '/api/user/menu', params: { token } })
}

// 前端 mock 测试用
export const getTestRoleApi = (token: string): Promise<IResponse<string[]>> => {
  return request.get({ url: '/mock/role/list2', params: { token } })
}