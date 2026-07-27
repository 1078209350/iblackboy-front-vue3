export interface RoleVO {
  id: number
  roleName: string
  roleDesc?: string
  status: 0 | 1
  createTime?: string
  updateTime?: string
}

export interface RolePageParams {
  page?: number
  size?: number
  keyword?: string
  status?: 0 | 1
}

export interface RolePageResult {
  records: RoleVO[]
  total: number
  current: number
  size: number
}

export interface RoleListResult {
  records: RoleVO[]
}

export interface RoleDetailResult {
  role: RoleVO
}

export interface RoleCreatePayload {
  roleName: string
  roleDesc?: string
  status?: 0 | 1
}

export type RoleUpdatePayload = RoleCreatePayload

export interface RoleCreateResult {
  id: number
}

export interface RoleMenuIdsResult {
  menuIds: number[]
}

export interface UserRoleIdsResult {
  roleIds: number[]
}