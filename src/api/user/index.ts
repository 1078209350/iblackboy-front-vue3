import request from '@/axios'
import type {
  UserPageParams,
  UserPageResult,
  UserDetailResult,
  UserCreatePayload,
  UserUpdatePayload,
  UserCreateResult
} from './types'
import type { UserRoleIdsResult } from '@/api/role/types'

// 分页查询用户列表
export const getUserPageApi = (
  params: UserPageParams
): Promise<IResponse<UserPageResult>> => {
  return request.get({ url: '/api/user/page', params })
}

// 根据 ID 查询用户详情
export const getUserDetailApi = (id: number): Promise<IResponse<UserDetailResult>> => {
  return request.get({ url: `/api/user/${id}` })
}

// 新增用户
export const createUserApi = (
  data: UserCreatePayload
): Promise<IResponse<UserCreateResult>> => {
  return request.post({ url: '/api/user', data })
}

// 更新用户
export const updateUserApi = (data: UserUpdatePayload): Promise<IResponse> => {
  return request.put({ url: '/api/user', data })
}

// 根据 ID 删除用户
export const deleteUserApi = (id: number): Promise<IResponse> => {
  return request.delete({ url: `/api/user/${id}` })
}

// 查询用户已绑角色 ID
export const getUserRoleIdsApi = (id: number): Promise<IResponse<UserRoleIdsResult>> => {
  return request.get({ url: `/api/user/${id}/roles` })
}

// 分配用户角色（全量替换）
export const assignUserRolesApi = (
  id: number,
  roleIds: number[]
): Promise<IResponse> => {
  return request.put({ url: `/api/user/${id}/roles`, data: { roleIds } })
}
