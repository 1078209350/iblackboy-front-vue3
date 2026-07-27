<script setup lang="tsx">
import { reactive, ref, unref } from 'vue'
import {
  getMenuTreeApi,
  getMenuDetailApi,
  createMenuApi,
  updateMenuApi,
  deleteMenuApi
} from '@/api/menu'
import type { MenuVO, MenuCreatePayload, MenuUpdatePayload } from '@/api/menu/types'
import { useTable } from '@/hooks/web/useTable'
import { useI18n } from '@/hooks/web/useI18n'
import { Table, TableColumn } from '@/components/Table'
import { ElTag, ElMessage, ElMessageBox } from 'element-plus'
import { Icon } from '@/components/Icon'
import { Search } from '@/components/Search'
import { FormSchema } from '@/components/Form'
import { ContentWrap } from '@/components/ContentWrap'
import Write from './components/Write.vue'
import Detail from './components/Detail.vue'
import { Dialog } from '@/components/Dialog'
import { BaseButton } from '@/components/Button'

const { t } = useI18n()

const searchParams = ref<{ metaTitle?: string }>({})

const { tableRegister, tableState, tableMethods } = useTable({
  fetchDataApi: async () => {
    const res = await getMenuTreeApi()
    let records = res?.data?.records || []
    // 前端过滤菜单名称（后端 tree 接口不带查询参数）
    const keyword = unref(searchParams).metaTitle?.trim()
    if (keyword) {
      records = filterTree(records, keyword)
    }
    return { list: records }
  }
})

const { dataList, loading } = tableState
const { getList } = tableMethods

// 递归过滤菜单树：命中 metaTitle（含 i18n 翻译）或子孙命中的都保留
const filterTree = (list: MenuVO[], keyword: string): MenuVO[] => {
  const kw = keyword.toLowerCase()
  const walk = (nodes: MenuVO[]): MenuVO[] => {
    const result: MenuVO[] = []
    nodes.forEach((n) => {
      const children = n.children ? walk(n.children) : []
      const title = t(n.metaTitle) || n.metaTitle || ''
      if (title.toLowerCase().includes(kw) || children.length) {
        result.push({ ...n, children: children.length ? children : n.children })
      }
    })
    return result
  }
  return walk(list)
}

const tableColumns = reactive<TableColumn[]>([
  {
    field: 'metaTitle',
    label: t('menu.menuName'),
    slots: {
      default: (data: any) => {
        const row = data.row as MenuVO
        const title = t(row.metaTitle)
        return <>{title !== row.metaTitle ? title : row.metaTitle}</>
      }
    }
  },
  {
    field: 'metaIcon',
    label: t('menu.icon'),
    width: 80,
    slots: {
      default: (data: any) => {
        const icon = (data.row as MenuVO).metaIcon
        return icon ? <Icon icon={icon} /> : null
      }
    }
  },
  {
    field: 'component',
    label: t('menu.component'),
    slots: {
      default: (data: any) => {
        const comp = (data.row as MenuVO).component
        return <>{comp === '#' ? '顶级目录' : comp === '##' ? '子目录' : comp}</>
      }
    }
  },
  {
    field: 'path',
    label: t('menu.path')
  },
  {
    field: 'status',
    label: t('menu.status'),
    width: 90,
    slots: {
      default: (data: any) => {
        const row = data.row as MenuVO
        return (
          <ElTag type={row.status === 0 ? 'danger' : 'success'}>
            {row.status === 1 ? t('userDemo.enable') : t('userDemo.disable')}
          </ElTag>
        )
      }
    }
  },
  {
    field: 'action',
    label: t('userDemo.action'),
    width: 240,
    fixed: 'right',
    slots: {
      default: (data: any) => {
        const row = data.row as MenuVO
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
])

const searchSchema = reactive<FormSchema[]>([
  {
    field: 'metaTitle',
    label: t('menu.menuName'),
    component: 'Input',
    componentProps: { placeholder: '搜索菜单名称', clearable: true }
  }
])

const setSearchParams = (data: any) => {
  searchParams.value = data
  getList()
}

const dialogVisible = ref(false)
const dialogTitle = ref('')

const currentRow = ref<MenuVO | undefined>()
const actionType = ref<'' | 'edit' | 'detail'>('')

const writeRef = ref<ComponentRef<typeof Write>>()

const saveLoading = ref(false)

const action = async (row: MenuVO, type: 'edit' | 'detail') => {
  dialogTitle.value = t(type === 'edit' ? 'exampleDemo.edit' : 'exampleDemo.detail')
  actionType.value = type
  const res = await getMenuDetailApi(row.id)
  currentRow.value = res?.data?.menu || row
  dialogVisible.value = true
}

const AddAction = () => {
  dialogTitle.value = t('exampleDemo.add')
  currentRow.value = undefined
  actionType.value = ''
  dialogVisible.value = true
}

const delData = async (row: MenuVO) => {
  try {
    await ElMessageBox.confirm(`确定删除菜单「${t(row.metaTitle) || row.metaTitle}」吗？`, '提示', {
      type: 'warning'
    })
  } catch {
    return
  }
  const res = await deleteMenuApi(row.id)
  if (res) {
    ElMessage.success('删除成功')
    getList()
  }
}

const save = async () => {
  const write = unref(writeRef)
  const formData = await write?.submit()
  if (!formData) return
  saveLoading.value = true
  try {
    if (actionType.value === 'edit' && currentRow.value?.id) {
      await updateMenuApi(currentRow.value.id, formData as MenuUpdatePayload)
    } else {
      await createMenuApi(formData as MenuCreatePayload)
    }
    ElMessage.success('操作成功')
    dialogVisible.value = false
    getList()
  } finally {
    saveLoading.value = false
  }
}
</script>

<template>
  <ContentWrap>
    <Search :schema="searchSchema" @reset="setSearchParams" @search="setSearchParams" />
    <div class="mb-10px">
      <BaseButton type="primary" @click="AddAction">{{ t('exampleDemo.add') }}</BaseButton>
    </div>
    <Table
      :columns="tableColumns"
      default-expand-all
      row-key="id"
      :data="dataList"
      :loading="loading"
      @register="tableRegister"
    />
  </ContentWrap>

  <Dialog v-model="dialogVisible" :title="dialogTitle">
    <Write v-if="actionType !== 'detail'" ref="writeRef" :current-row="currentRow" />

    <Detail v-if="actionType === 'detail'" :current-row="currentRow" />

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
</template>
