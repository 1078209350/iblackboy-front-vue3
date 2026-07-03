<script setup lang="ts">
import { Form, FormSchema } from '@/components/Form'
import { useForm } from '@/hooks/web/useForm'
import { PropType, computed, watch } from 'vue'
import type { UserVO } from '@/api/user/types'
import { useValidator } from '@/hooks/web/useValidator'

const { required } = useValidator()

const props = defineProps({
  currentRow: {
    type: Object as PropType<UserVO>,
    default: () => undefined
  },
  formSchema: {
    type: Array as PropType<FormSchema[]>,
    default: () => []
  }
})

const isEdit = computed(() => !!props.currentRow?.id)

const rules = computed(() => {
  const base: Record<string, any> = {
    name: [required()]
  }
  // 仅在新增时校验密码必填；编辑时留空表示不改
  if (!isEdit.value) {
    base.password = [required()]
  }
  return base
})

const { formRegister, formMethods } = useForm()
const { setValues, getFormData, getElFormExpose, setSchema } = formMethods

const submit = async () => {
  const elForm = await getElFormExpose()
  const valid = await elForm?.validate().catch((err) => {
    console.log(err)
  })
  if (valid) {
    const formData = await getFormData()
    return formData
  }
}

watch(
  () => props.currentRow,
  async (currentRow) => {
    // 编辑时：密码框 placeholder 提示留空不修改
    await setSchema([
      {
        field: 'password',
        path: 'componentProps.placeholder',
        value: isEdit.value ? '留空表示不修改密码' : '请输入密码'
      }
    ])
    if (!currentRow) {
      // 新增：给个默认值
      setValues({ status: 1 })
      return
    }
    setValues(currentRow)
  },
  {
    deep: true,
    immediate: true
  }
)

defineExpose({
  submit
})
</script>

<template>
  <Form :rules="rules" @register="formRegister" :schema="formSchema" />
</template>
