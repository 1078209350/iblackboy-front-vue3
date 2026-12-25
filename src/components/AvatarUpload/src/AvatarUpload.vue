<script setup lang="ts">
import { ref } from 'vue'
import { ElUpload, ElImage, ElMessage, ElButton } from 'element-plus'
import type { UploadRawFile, UploadRequestOptions } from 'element-plus'
import { Icon } from '@/components/Icon'
import { uploadFileApi } from '@/api/file'

defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  clearable: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE = 10 * 1024 * 1024
const ACCEPT = '.jpg,.jpeg,.png,.webp'

const uploading = ref(false)

const beforeUpload = (file: UploadRawFile) => {
  if (!ALLOWED_TYPES.includes(file.type)) {
    ElMessage.error('只支持 jpg/png/webp 格式')
    return false
  }
  if (file.size > MAX_SIZE) {
    ElMessage.error('图片不能超过 10MB')
    return false
  }
  return true
}

const handleUpload = async (options: UploadRequestOptions) => {
  uploading.value = true
  try {
    const res = await uploadFileApi(options.file)
    const url = res?.data?.url
    if (url) {
      emit('update:modelValue', url)
      ElMessage.success('上传成功')
    }
  } finally {
    uploading.value = false
  }
}

const handleRemove = () => {
  emit('update:modelValue', '')
}
</script>

<template>
  <div class="avatar-upload">
    <ElUpload
      class="avatar-upload__trigger"
      :show-file-list="false"
      :accept="ACCEPT"
      :before-upload="beforeUpload"
      :http-request="handleUpload"
      :disabled="uploading"
    >
      <div v-loading="uploading" class="avatar-upload__box">
        <ElImage v-if="modelValue" :src="modelValue" fit="cover" class="avatar-upload__img" />
        <Icon v-else icon="ep:plus" class="avatar-upload__plus" />
      </div>
    </ElUpload>
    <div class="avatar-upload__tips">
      <span>支持 jpg / png / webp，不超过 10MB</span>
      <ElButton v-if="modelValue && clearable" link type="danger" @click="handleRemove">
        移除
      </ElButton>
    </div>
  </div>
</template>

<style lang="less" scoped>
.avatar-upload {
  display: flex;
  flex-direction: column;
  align-items: flex-start;

  &__box {
    display: flex;
    width: 88px;
    height: 88px;
    overflow: hidden;
    cursor: pointer;
    border: 1px dashed var(--el-border-color);
    border-radius: 6px;
    align-items: center;
    justify-content: center;
    transition: border-color 0.2s;

    &:hover {
      border-color: var(--el-color-primary);
    }
  }

  &__img {
    width: 100%;
    height: 100%;
  }

  &__plus {
    font-size: 24px;
    color: var(--el-text-color-secondary);
  }

  &__tips {
    display: flex;
    margin-top: 4px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
    align-items: center;
    gap: 8px;
  }
}
</style>
