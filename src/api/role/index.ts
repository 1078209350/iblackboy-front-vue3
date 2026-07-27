import request from '@/axios'
import type {
  RolePageParams,
  RolePageResult,
  RoleListResult,
  RoleDetailResult,
  RoleCreatePayload,
  RoleUpdatePayload,
  RoleCreateResult,
  RoleMenuIdsResult
} from './types'

// 分页查询角色列表
export const getRolePageApi = (
  params: RolePageParams
): Promise<IResponse<RolePageResult>> => {
  return request.get({ url: '/api/role/page', params })
}

// 查询所有启用状态的角色（下拉框数据源）
export const getRoleListApi = (): Promise<IResponse<RoleListResult>> => {
  return request.get({ url: '/api/role/list' })
}

// 查询角色详情
export const getRoleDetailApi = (id: number): Promise<IResponse<RoleDetailResult>> => {
  return request.get({ url: `/api/role/${id}` })
}

// 新增角色
export const createRoleApi = (
  data: RoleCreatePayload
): Promise<IResponse<RoleCreateResult>> => {
  return request.post({ url: '/api/role', data })
}

// 编辑角色
export const updateRoleApi = (
  id: number,
  data: RoleUpdatePayload
): Promise<IResponse> => {
  return request.put({ url: `/api/role/${id}`, data })
}

// 删除角色
export const deleteRoleApi = (id: number): Promise<IResponse> => {
  return request.delete({ url: `/api/role/${id}` })
}

// 查询角色已绑菜单 ID
export const getRoleMenuIdsApi = (
  id: number
): Promise<IResponse<RoleMenuIdsResult>> => {
  return request.get({ url: `/api/role/${id}/menus` })
}

// 分配角色菜单（全量替换）
export const assignRoleMenusApi = (
  id: number,
  menuIds: number[]
): Promise<IResponse> => {
  return request.put({ url: `/api/role/${id}/menus`, data: { menuIds } })
}