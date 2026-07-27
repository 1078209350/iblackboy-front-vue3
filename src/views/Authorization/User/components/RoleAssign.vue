<script setup lang="ts">
import { ref, watch, PropType } from 'vue'
import { ElDrawer, ElCheckboxGroup, ElCheckbox, ElMessage, ElButton, ElEmpty } from 'element-plus'
import { getRoleListApi } from '@/api/role'
import { getUserRoleIdsApi, assignUserRolesApi } from '@/api/user'
import type { RoleVO } from '@/api/role/types'
import type { UserVO } from '@/api/user/types'

const props = defineProps({
  user: {
    type: Object as PropType<UserVO | undefined>,
    default: () => undefined
  }
})

const emit = defineEmits<{
  (e: 'success'): void
}>()

const visible = defineModel<boolean>({ required: true })

const roleList = ref<RoleVO[]>([])
const selectedRoleIds = ref<number[]>([])
const dataLoading = ref(false)
const saveLoading = ref(false)

const loadData = async () => {
  if (!props.user?.id) return
  dataLoading.value = true
  try {
    const [rolesRes, boundRes] = await Promise.all([
      getRoleListApi(),
      getUserRoleIdsApi(props.user.id)
    ])
    roleList.value = rolesRes?.data?.records || []
    selectedRoleIds.value = boundRes?.data?.roleIds || []
  } finally {
    dataLoading.value = false
  }
}

watch(visible, (val) => {
  if (val) {
    roleList.value = []
    selectedRoleIds.value = []
    loadData()
  }
})

const handleClose = () => {
  visible.value = false
}

const handleSave = async () => {
  if (!props.user?.id) return
  saveLoading.value = true
  try {
    await assignUserRolesApi(props.user.id, selectedRoleIds.value)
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
    :title="`分配角色${user?.name ? ` - ${user.name}` : ''}`"
    size="400px"
    :close-on-click-modal="false"
  >
    <div v-loading="dataLoading" class="role-assign">
      <ElEmpty v-if="!dataLoading && roleList.length === 0" description="暂无可用角色" />
      <ElCheckboxGroup v-else v-model="selectedRoleIds" class="flex flex-col gap-8px">
        <ElCheckbox v-for="role in roleList" :key="role.id" :value="role.id">
          {{ role.roleName }}
          <span v-if="role.roleDesc" class="text-gray-400 ml-4px">({{ role.roleDesc }})</span>
        </ElCheckbox>
      </ElCheckboxGroup>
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
.role-assign {
  min-height: 200px;
}
</style>
