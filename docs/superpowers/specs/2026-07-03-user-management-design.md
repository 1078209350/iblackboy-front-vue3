# 用户管理页面 - 设计文档

> 日期：2026-07-03
> 关联后端文档：`iblackboy/docs/api-user-crud.md`

## 1. 目标

对接后端 `UserController` 的 5 个接口（分页/详情/新增/更新/删除），在管理端提供一个可用的用户管理页面。重写现有 `src/views/Authorization/User/User.vue`（旧版是部门树 + mock 数据）。

## 2. 影响范围

新增：
- `src/api/user/index.ts`
- `src/api/user/types.ts`

重写：
- `src/views/Authorization/User/User.vue`
- `src/views/Authorization/User/components/Write.vue`
- `src/views/Authorization/User/components/Detail.vue`

不动：
- `src/api/department/*`、`src/api/login/*`（不确定是否被其他页面复用）
- 路由配置（现有 `/authorization/user` 入口保留）

## 3. API 层设计

`src/api/user/types.ts`：

```ts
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
```

`src/api/user/index.ts`：

```ts
getUserPageApi(params: UserPageParams)  → GET    /api/user/page
getUserDetailApi(id: number)            → GET    /api/user/{id}   // 响应 data.user
createUserApi(data: UserCreatePayload)  → POST   /api/user
updateUserApi(data: UserUpdatePayload)  → PUT    /api/user
deleteUserApi(id: number)               → DELETE /api/user/{id}
```

均使用现有 `@/axios` 实例，响应类型 `IResponse<T>`。

## 4. 页面 User.vue

布局：单栏，去掉部门树。

- 顶部 Search：一个 `keyword` 输入框（模糊匹配 name/nickName/phone）
- 工具栏：新增按钮
- 表格列：
  - 序号
  - 头像（`<el-image>` 32x32，圆形，失败占位）
  - name
  - nickName
  - phone
  - roleName（`<el-tag>`，admin=danger、guest=info）
  - status（`<el-tag>`：启用=success、禁用=info）
  - createTime
  - 操作：编辑 / 详情 / 删除
- 分页：`useTable` 的 currentPage/pageSize 映射为请求 `page/size`；响应 `records/total` 映射为 hook 的 `list/total`

使用 `useTable` + `useCrudSchemas` 保持项目风格一致。

## 5. Write.vue（新增/编辑弹窗）

字段：
| 字段 | 组件 | 必填 | 备注 |
|---|---|---|---|
| name | Input | 是 | |
| password | Input password | 新增必填；编辑可空 | 编辑模式下 placeholder 提示"留空表示不修改密码" |
| nickName | Input | 否 | |
| phone | Input | 否 | 简单长度校验，不做手机号正则 |
| avatar | Input | 否 | URL |
| roleName | Select | 否 | 选项：admin / guest（写死） |
| status | RadioGroup | 否 | 启用(1)/禁用(0)，默认 1 |

编辑打开时：调 `getUserDetailApi(id)`，取 `data.user` 回填。
提交时：
- 新增 → `createUserApi`
- 编辑 → `updateUserApi`，password 为空字符串则不发送该字段（或发送空串，后端会跳过更新）

## 6. Detail.vue

只读展示所有 UserVO 字段，头像用 `<el-image>` 大图预览。

## 7. 交互 & 错误处理

- 删除：`ElMessageBox.confirm` 二次确认
- 保存成功：`ElMessage.success('操作成功')`，关闭弹窗，刷新列表
- 后端 `success=false`：现有 axios 拦截器已弹 `message`，页面层不再重复处理
- 加载态：新增/编辑保存按钮加 loading，删除单行加 loading

## 8. 非目标

- 不接入头像上传（后端未提供接口）
- 不接入 token/Authorization header（后端本轮尚未启用）
- 不做 roleName 与角色管理页面的联动（避免 mock 数据混淆）
- 不改动 `src/api/department`
