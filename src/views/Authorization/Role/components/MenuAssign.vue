<script setup lang="ts">
import { ref, watch, nextTick, PropType } from 'vue'
import { ElDrawer, ElTree, ElMessage, ElButton } from 'element-plus'
import { getRoleMenuIdsApi, assignRoleMenusApi } from '@/api/role'
import { getMenuListApi } from '@/api/menu'
import type { RoleVO } from '@/api/role/types'

const props = defineProps({
  role: {
    type: Object as PropType<RoleVO | undefined>,
    default: () => undefined
  }
})

const emit = defineEmits<{
  (e: 'success'): void
}>()

const visible = defineModel<boolean>({ required: true })

const treeRef = ref<InstanceType<typeof ElTree>>()
const treeData = ref<any[]>([])
const treeLoading = ref(false)
const saveLoading = ref(false)

const treeProps = {
  children: 'children',
  label: (data: any) => data?.meta?.title || data?.title || ''
}

// 打开抽屉：并发拉菜单树 + 已绑 menuIds
const loadData = async () => {
  if (!props.role?.id) return
  treeLoading.value = true
  try {
    const [menuRes, boundRes] = await Promise.all([
      getMenuListApi(),
      getRoleMenuIdsApi(props.role.id)
    ])
    treeData.value = menuRes?.data?.list || []
    await nextTick()
    const menuIds = boundRes?.data?.menuIds || []
    // check-strictly 模式下逐个勾选，不联动父子
    menuIds.forEach((id) => {
      treeRef.value?.setChecked(id, true, false)
    })
  } finally {
    treeLoading.value = false
  }
}

watch(visible, (val) => {
  if (val) {
    // 每次打开都重新拉，避免脏数据
    treeData.value = []
    loadData()
  }
})

const handleClose = () => {
  visible.value = false
}

const handleSave = async () => {
  if (!props.role?.id) return
  // 已勾选 + 半勾选一起收集（父节点为半勾选时也应保留部分子菜单，这里只收集叶子勾选）
  const checkedKeys = (treeRef.value?.getCheckedKeys() || []) as number[]
  const halfCheckedKeys = (treeRef.value?.getHalfCheckedKeys() || []) as number[]
  const menuIds = [...checkedKeys, ...halfCheckedKeys]
  saveLoading.value = true
  try {
    await assignRoleMenusApi(props.role.id, menuIds)
    ElMessage.success('分配成功')
    visible.value = false
    emit('success')
  } finally {
    saveLoading.value = false
  }
}
</script>

<template>
  <ElDrawer
    v-model="visible"
    :title="`分配菜单${role?.roleName ? ` - ${role.roleName}` : ''}`"
    size="400px"
    :close-on-click-modal="false"
  >
    <div v-loading="treeLoading" class="menu-assign">
      <ElTree
        ref="treeRef"
        show-checkbox
        node-key="id"
        default-expand-all
        highlight-current
        :expand-on-click-node="false"
        :data="treeData"
        :props="treeProps"
      />
    </div>
    <template #footer>
      <div class="flex justify-end">
        <ElButton @click="handleClose">取消</ElButton>
        <ElButton type="primary" :loading="saveLoading" @click="handleSave">保存</ElButton>
      </div>
    </template>
  </ElDrawer>
</template>

<style lang="less" scoped>
.menu-assign {
  min-height: 200px;
}
</style>
