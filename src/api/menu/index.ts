import request from '@/axios'
import type {
  MenuTreeResult,
  MenuListResult,
  MenuDetailResult,
  MenuCreatePayload,
  MenuUpdatePayload,
  MenuCreateResult
} from './types'

// 全量菜单树（管理页表格 / 角色分配抽屉的数据源）
export const getMenuTreeApi = (): Promise<IResponse<MenuTreeResult>> => {
  return request.get({ url: '/api/menu/tree' })
}

// 全量菜单扁平列表（父级菜单下拉数据源）
export const getMenuListApi = (): Promise<IResponse<MenuListResult>> => {
  return request.get({ url: '/api/menu/list' })
}

// 菜单详情
export const getMenuDetailApi = (id: number): Promise<IResponse<MenuDetailResult>> => {
  return request.get({ url: `/api/menu/${id}` })
}

// 新增菜单
export const createMenuApi = (
  data: MenuCreatePayload
): Promise<IResponse<MenuCreateResult>> => {
  return request.post({ url: '/api/menu', data })
}

// 编辑菜单
export const updateMenuApi = (
  id: number,
  data: MenuUpdatePayload
): Promise<IResponse> => {
  return request.put({ url: `/api/menu/${id}`, data })
}

// 删除菜单
export const deleteMenuApi = (id: number): Promise<IResponse> => {
  return request.delete({ url: `/api/menu/${id}` })
}
