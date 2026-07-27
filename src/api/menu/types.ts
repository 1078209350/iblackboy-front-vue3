export interface MenuVO {
  id: number
  parentId: number
  path: string
  name: string
  component: string
  redirect?: string | null
  metaTitle: string
  metaIcon?: string | null
  metaHidden?: boolean
  metaAlwaysShow?: boolean
  metaNoCache?: boolean
  metaAffix?: boolean
  metaNoTagsView?: boolean
  metaBreadcrumb?: boolean
  sortOrder?: number
  status: 0 | 1
  children?: MenuVO[] | null
}

export interface MenuTreeResult {
  records: MenuVO[]
}

export interface MenuListResult {
  records: MenuVO[]
}

export interface MenuDetailResult {
  menu: MenuVO
}

export interface MenuCreatePayload {
  parentId?: number
  path: string
  name: string
  component: string
  redirect?: string | null
  metaTitle: string
  metaIcon?: string | null
  metaHidden?: boolean
  metaAlwaysShow?: boolean
  metaNoCache?: boolean
  metaAffix?: boolean
  metaNoTagsView?: boolean
  metaBreadcrumb?: boolean
  sortOrder?: number
  status?: 0 | 1
}

export type MenuUpdatePayload = MenuCreatePayload

export interface MenuCreateResult {
  id: number
}
