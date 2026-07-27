<script setup lang="tsx">
import { ContentWrap } from '@/components/ContentWrap'
import { useI18n } from '@/hooks/web/useI18n'
import { Table } from '@/components/Table'
import { ref, unref, reactive } from 'vue'
import { ElTag, ElMessage, ElMessageBox } from 'element-plus'
import {
  getRolePageApi,
  getRoleDetailApi,
  createRoleApi,
  updateRoleApi,
  deleteRoleApi
} from '@/api/role'
import type { RoleVO, RoleCreatePayload, RoleUpdatePayload } from '@/api/role/types'
import { useTable } from '@/hooks/web/useTable'
import { Search } from '@/components/Search'
import Write from './components/Write.vue'
import Detail from './components/Detail.vue'
import MenuAssign from './components/MenuAssign.vue'
import { Dialog } from '@/components/Dialog'
import { CrudSchema, useCrudSchemas } from '@/hooks/web/useCrudSchemas'
import { BaseButton } from '@/components/Button'

const { t } = useI18n()

const searchParams = ref<{ keyword?: string; status?: number | '' }>({
  keyword: '',
  status: ''
})

const { tableRegister, tableState, tableMethods } = useTable({
  fetchDataApi: async () => {
    const { pageSize, currentPage } = tableState
    const params: any = {
      page: unref(currentPage),
      size: unref(pageSize)
    }
    if (unref(searchParams).keyword) params.keyword = unref(searchParams).keyword
    if (unref(searchParams).status !== '') params.status = unref(searchParams).status
    const res = await getRolePageApi(params)
    return {
      list: res?.data?.records || [],
      total: res?.data?.total || 0
    }
  }
})
const { total, loading, dataList, pageSize, currentPage } = tableState
const { getList } = tableMethods

const statusOptions = [
  { label: '全部', value: '' },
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
    field: 'roleName',
    label: '角色名称',
    search: { hidden: true },
    form: {
      component: 'Input',
      componentProps: { placeholder: '请输入角色名称' }
    }
  },
  {
    field: 'roleDesc',
    label: '角色描述',
    search: { hidden: true },
    form: {
      component: 'Input',
      componentProps: { placeholder: '请输入角色描述' }
    },
    table: {
      slots: {
        default: (data: any) => {
          const row = data.row as RoleVO
          return <span>{row.roleDesc || '-'}</span>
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
      componentProps: { options: [
        { label: '启用', value: 1 },
        { label: '禁用', value: 0 }
      ]}
    },
    table: {
      width: 90,
      slots: {
        default: (data: any) => {
          const row = data.row as RoleVO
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
        default: (data: RoleVO) => (data.status === 1 ? <span>启用</span> : <span>禁用</span>)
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
      componentProps: { placeholder: '搜索角色名称 / 描述', clearable: true }
    }
  },
  {
    field: 'statusFilter',
    label: '状态',
    table: { hidden: true },
    form: { hidden: true },
    detail: { hidden: true },
    search: {
      component: 'Select',
      value: '',
      componentProps: {
        placeholder: '全部',
        clearable: false,
        options: statusOptions
      }
    }
  },
  {
    field: 'action',
    label: '操作',
    form: { hidden: true },
    detail: { hidden: true },
    search: { hidden: true },
    table: {
      width: 320,
      fixed: 'right',
      slots: {
        default: (data: any) => {
          const row = data.row as RoleVO
          return (
            <>
              <BaseButton type="primary" link onClick={() => action(row, 'edit')}>
                {t('exampleDemo.edit')}
              </BaseButton>
              <BaseButton type="success" link onClick={() => action(row, 'detail')}>
                {t('exampleDemo.detail')}
              </BaseButton>
              <BaseButton type="warning" link onClick={() => openMenuAssign(row)}>
                分配菜单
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
  searchParams.value = {
    keyword: params.keyword || '',
    status: params.statusFilter !== undefined ? params.statusFilter : ''
  }
  getList()
}

// CRUD 弹窗
const dialogVisible = ref(false)
const dialogTitle = ref('')
const currentRow = ref<RoleVO | undefined>()
const actionType = ref<'' | 'edit' | 'detail'>('')

const AddAction = () => {
  dialogTitle.value = t('exampleDemo.add')
  currentRow.value = undefined
  actionType.value = ''
  dialogVisible.value = true
}

const action = async (row: RoleVO, type: 'edit' | 'detail') => {
  dialogTitle.value = t(type === 'edit' ? 'exampleDemo.edit' : 'exampleDemo.detail')
  actionType.value = type
  const res = await getRoleDetailApi(row.id)
  currentRow.value = res?.data?.role || row
  dialogVisible.value = true
}

const delData = async (row: RoleVO) => {
  try {
    await ElMessageBox.confirm(`确定删除角色「${row.roleName}」吗？`, '提示', {
      type: 'warning'
    })
  } catch {
    return
  }
  const res = await deleteRoleApi(row.id)
  if (res) {
    ElMessage.success('删除成功')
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
    if (actionType.value === 'edit' && currentRow.value?.id) {
      const payload: RoleUpdatePayload = {
        ...(formData as RoleCreatePayload)
      }
      await updateRoleApi(currentRow.value.id, payload)
    } else {
      const payload = { ...formData } as RoleCreatePayload
      await createRoleApi(payload)
    }
    ElMessage.success('操作成功')
    dialogVisible.value = false
    if (actionType.value !== 'edit') currentPage.value = 1
    getList()
  } finally {
    saveLoading.value = false
  }
}

// 菜单分配抽屉
const menuAssignVisible = ref(false)
const menuAssignRole = ref<RoleVO>()

const openMenuAssign = (row: RoleVO) => {
  menuAssignRole.value = row
  menuAssignVisible.value = true
}
</script>

<template>
  <ContentWrap>
    <Search
      :schema="allSchemas.searchSchema"
      @reset="setSearchParams"
      @search="setSearchParams"
    />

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

    <!-- 菜单分配抽屉 -->
    <MenuAssign v-model="menuAssignVisible" :role="menuAssignRole" @success="getList" />
  </ContentWrap>
</template>