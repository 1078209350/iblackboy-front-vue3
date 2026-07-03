<script setup lang="tsx">
import { ContentWrap } from '@/components/ContentWrap'
import { useI18n } from '@/hooks/web/useI18n'
import { Table } from '@/components/Table'
import { ref, unref, reactive } from 'vue'
import { ElImage, ElTag, ElMessage, ElMessageBox } from 'element-plus'
import {
  getUserPageApi,
  getUserDetailApi,
  createUserApi,
  updateUserApi,
  deleteUserApi
} from '@/api/user'
import type { UserVO, UserCreatePayload, UserUpdatePayload } from '@/api/user/types'
import { useTable } from '@/hooks/web/useTable'
import { Search } from '@/components/Search'
import Write from './components/Write.vue'
import Detail from './components/Detail.vue'
import { Dialog } from '@/components/Dialog'
import { CrudSchema, useCrudSchemas } from '@/hooks/web/useCrudSchemas'
import { BaseButton } from '@/components/Button'

const { t } = useI18n()

const searchParams = ref<{ keyword?: string }>({})

const { tableRegister, tableState, tableMethods } = useTable({
  fetchDataApi: async () => {
    const { pageSize, currentPage } = tableState
    const res = await getUserPageApi({
      page: unref(currentPage),
      size: unref(pageSize),
      ...unref(searchParams)
    })
    return {
      list: res?.data?.records || [],
      total: res?.data?.total || 0
    }
  }
})
const { total, loading, dataList, pageSize, currentPage } = tableState
const { getList } = tableMethods

const roleOptions = [
  { label: 'admin', value: 'admin' },
  { label: 'guest', value: 'guest' }
]

const statusOptions = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 0 }
]

const crudSchemas = reactive<CrudSchema[]>([
  {
    field: 'index',
    label: '序号',
    form: { hidden: true },
    search: { hidden: true },
    detail: { hidden: true },
    table: { type: 'index', width: 60 }
  },
  {
    field: 'avatar',
    label: '头像',
    search: { hidden: true },
    form: {
      component: 'Input',
      componentProps: { placeholder: '请输入头像 URL' }
    },
    detail: {
      slots: {
        default: (data: UserVO) =>
          data.avatar ? (
            <ElImage
              src={data.avatar}
              style="width:64px;height:64px;border-radius:50%"
              fit="cover"
            />
          ) : (
            <span>-</span>
          )
      }
    },
    table: {
      width: 80,
      slots: {
        default: (data: any) => {
          const row = data.row as UserVO
          return row.avatar ? (
            <ElImage
              src={row.avatar}
              style="width:32px;height:32px;border-radius:50%"
              fit="cover"
            />
          ) : (
            <span>-</span>
          )
        }
      }
    }
  },
  {
    field: 'name',
    label: '用户名',
    search: {
      hidden: true
    },
    form: {
      component: 'Input',
      componentProps: { placeholder: '请输入用户名' }
    }
  },
  {
    field: 'password',
    label: '密码',
    search: { hidden: true },
    table: { hidden: true },
    detail: { hidden: true },
    form: {
      component: 'Input',
      componentProps: {
        type: 'password',
        showPassword: true,
        placeholder: '请输入密码'
      }
    }
  },
  {
    field: 'nickName',
    label: '昵称',
    search: { hidden: true },
    form: {
      component: 'Input',
      componentProps: { placeholder: '请输入昵称' }
    }
  },
  {
    field: 'phone',
    label: '手机号',
    search: { hidden: true },
    form: {
      component: 'Input',
      componentProps: { placeholder: '请输入手机号' }
    }
  },
  {
    field: 'roleName',
    label: '角色',
    search: { hidden: true },
    form: {
      component: 'Select',
      componentProps: {
        placeholder: '请选择角色',
        options: roleOptions
      }
    },
    table: {
      width: 100,
      slots: {
        default: (data: any) => {
          const row = data.row as UserVO
          if (!row.roleName) return <span>-</span>
          const type = row.roleName === 'admin' ? 'danger' : 'info'
          return <ElTag type={type}>{row.roleName}</ElTag>
        }
      }
    }
  },
  {
    field: 'status',
    label: '状态',
    search: { hidden: true },
    form: {
      component: 'RadioGroup',
      value: 1,
      componentProps: { options: statusOptions }
    },
    table: {
      width: 90,
      slots: {
        default: (data: any) => {
          const row = data.row as UserVO
          return row.status === 1 ? (
            <ElTag type="success">启用</ElTag>
          ) : (
            <ElTag type="info">禁用</ElTag>
          )
        }
      }
    },
    detail: {
      slots: {
        default: (data: UserVO) => (data.status === 1 ? <span>启用</span> : <span>禁用</span>)
      }
    }
  },
  {
    field: 'createTime',
    label: '创建时间',
    search: { hidden: true },
    form: { hidden: true },
    table: { width: 170 }
  },
  {
    field: 'updateTime',
    label: '更新时间',
    search: { hidden: true },
    form: { hidden: true },
    table: { hidden: true }
  },
  {
    field: 'keyword',
    label: '关键字',
    table: { hidden: true },
    form: { hidden: true },
    detail: { hidden: true },
    search: {
      component: 'Input',
      componentProps: { placeholder: '搜索用户名 / 昵称 / 手机号', clearable: true }
    }
  },
  {
    field: 'action',
    label: '操作',
    form: { hidden: true },
    detail: { hidden: true },
    search: { hidden: true },
    table: {
      width: 240,
      fixed: 'right',
      slots: {
        default: (data: any) => {
          const row = data.row as UserVO
          return (
            <>
              <BaseButton type="primary" link onClick={() => action(row, 'edit')}>
                {t('exampleDemo.edit')}
              </BaseButton>
              <BaseButton type="success" link onClick={() => action(row, 'detail')}>
                {t('exampleDemo.detail')}
              </BaseButton>
              <BaseButton type="danger" link onClick={() => delData(row)}>
                {t('exampleDemo.del')}
              </BaseButton>
            </>
          )
        }
      }
    }
  }
])

const { allSchemas } = useCrudSchemas(crudSchemas)

const setSearchParams = (params: any) => {
  currentPage.value = 1
  searchParams.value = params
  getList()
}

const dialogVisible = ref(false)
const dialogTitle = ref('')
const currentRow = ref<UserVO | undefined>()
const actionType = ref<'' | 'edit' | 'detail'>('')

const AddAction = () => {
  dialogTitle.value = t('exampleDemo.add')
  currentRow.value = undefined
  actionType.value = ''
  dialogVisible.value = true
}

const action = async (row: UserVO, type: 'edit' | 'detail') => {
  dialogTitle.value = t(type === 'edit' ? 'exampleDemo.edit' : 'exampleDemo.detail')
  actionType.value = type
  // 打开弹窗前拉最新详情
  const res = await getUserDetailApi(row.id)
  currentRow.value = res?.data?.user || row
  dialogVisible.value = true
}

const delData = async (row: UserVO) => {
  try {
    await ElMessageBox.confirm(`确定删除用户「${row.name}」吗？`, '提示', {
      type: 'warning'
    })
  } catch {
    return
  }
  const res = await deleteUserApi(row.id)
  if (res) {
    ElMessage.success('删除成功')
    // 删除最后一页最后一条时，退回上一页
    if (dataList.value.length === 1 && currentPage.value > 1) {
      currentPage.value = currentPage.value - 1
    } else {
      getList()
    }
  }
}

const writeRef = ref<ComponentRef<typeof Write>>()
const saveLoading = ref(false)

const save = async () => {
  const write = unref(writeRef)
  const formData = await write?.submit()
  if (!formData) return
  saveLoading.value = true
  try {
    let res: any
    if (actionType.value === 'edit' && currentRow.value?.id) {
      const payload: UserUpdatePayload = {
        ...(formData as Partial<UserCreatePayload>),
        id: currentRow.value.id
      }
      // 编辑时密码为空则不传，避免覆盖
      if (!payload.password) delete payload.password
      res = await updateUserApi(payload)
    } else {
      const payload = { ...formData } as UserCreatePayload
      res = await createUserApi(payload)
    }
    if (res) {
      ElMessage.success('操作成功')
      dialogVisible.value = false
      if (actionType.value !== 'edit') currentPage.value = 1
      getList()
    }
  } finally {
    saveLoading.value = false
  }
}
</script>

<template>
  <ContentWrap>
    <Search :schema="allSchemas.searchSchema" @reset="setSearchParams" @search="setSearchParams" />

    <div class="mb-10px">
      <BaseButton type="primary" @click="AddAction">{{ t('exampleDemo.add') }}</BaseButton>
    </div>

    <Table
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :columns="allSchemas.tableColumns"
      :data="dataList"
      :loading="loading"
      @register="tableRegister"
      :pagination="{ total }"
    />

    <Dialog v-model="dialogVisible" :title="dialogTitle">
      <Write
        v-if="actionType !== 'detail'"
        ref="writeRef"
        :form-schema="allSchemas.formSchema"
        :current-row="currentRow"
      />
      <Detail
        v-if="actionType === 'detail'"
        :detail-schema="allSchemas.detailSchema"
        :current-row="currentRow"
      />
      <template #footer>
        <BaseButton
          v-if="actionType !== 'detail'"
          type="primary"
          :loading="saveLoading"
          @click="save"
        >
          {{ t('exampleDemo.save') }}
        </BaseButton>
        <BaseButton @click="dialogVisible = false">{{ t('dialogDemo.close') }}</BaseButton>
      </template>
    </Dialog>
  </ContentWrap>
</template>
