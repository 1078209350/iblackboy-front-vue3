<script setup lang="ts">
import { Form, FormSchema } from '@/components/Form'
import { useForm } from '@/hooks/web/useForm'
import { PropType, reactive, watch } from 'vue'
import { useValidator } from '@/hooks/web/useValidator'
import { useI18n } from '@/hooks/web/useI18n'
import { getMenuTreeApi } from '@/api/menu'
import type { MenuVO, MenuCreatePayload } from '@/api/menu/types'

const { t } = useI18n()
const { required } = useValidator()

const props = defineProps({
  currentRow: {
    type: Object as PropType<MenuVO | undefined>,
    default: () => undefined
  }
})

const formSchema = reactive<FormSchema[]>([
  {
    field: 'parentId',
    label: '父级菜单',
    component: 'TreeSelect',
    colProps: { span: 24 },
    componentProps: {
      nodeKey: 'id',
      props: {
        label: (data: MenuVO) => t(data.metaTitle) || data.metaTitle,
        value: 'id',
        children: 'children'
      },
      highlightCurrent: true,
      expandOnClickNode: false,
      checkStrictly: true,
      checkOnClickNode: true,
      clearable: true,
      placeholder: '不选则为顶级菜单'
    },
    optionApi: async () => {
      const res = await getMenuTreeApi()
      return res?.data?.records || []
    }
  },
  {
    field: 'metaTitle',
    label: t('menu.menuName'),
    component: 'Input',
    componentProps: { placeholder: '菜单标题（支持 i18n key，如 router.dashboard）' }
  },
  {
    field: 'name',
    label: t('menu.name'),
    component: 'Input',
    componentProps: { placeholder: '路由名，大驼峰，全局唯一' }
  },
  {
    field: 'path',
    label: t('menu.path'),
    component: 'Input',
    componentProps: { placeholder: '路由路径' }
  },
  {
    field: 'component',
    label: t('menu.component'),
    component: 'Input',
    componentProps: { placeholder: '# 顶层布局 / ## 父级布局 / views/xxx' }
  },
  {
    field: 'redirect',
    label: '重定向',
    component: 'Input',
    componentProps: { placeholder: '选填' }
  },
  {
    field: 'metaIcon',
    label: t('menu.icon'),
    component: 'Input',
    componentProps: { placeholder: '如 vi-ant-design:setting-filled' }
  },
  {
    field: 'sortOrder',
    label: '排序',
    component: 'InputNumber',
    componentProps: { min: 0, controlsPosition: 'right' },
    value: 0
  },
  {
    field: 'status',
    label: t('menu.status'),
    component: 'Select',
    value: 1,
    componentProps: {
      options: [
        { label: t('userDemo.disable'), value: 0 },
        { label: t('userDemo.enable'), value: 1 }
      ]
    }
  },
  {
    field: 'metaHidden',
    label: t('menu.hidden'),
    component: 'Switch',
    value: false
  },
  {
    field: 'metaAlwaysShow',
    label: t('menu.alwaysShow'),
    component: 'Switch',
    value: false
  },
  {
    field: 'metaNoCache',
    label: t('menu.noCache'),
    component: 'Switch',
    value: false
  },
  {
    field: 'metaBreadcrumb',
    label: t('menu.breadcrumb'),
    component: 'Switch',
    value: true
  },
  {
    field: 'metaAffix',
    label: t('menu.affix'),
    component: 'Switch',
    value: false
  },
  {
    field: 'metaNoTagsView',
    label: t('menu.noTagsView'),
    component: 'Switch',
    value: false
  }
])

const rules = reactive({
  metaTitle: [required()],
  name: [required()],
  path: [required()],
  component: [required()]
})

const { formRegister, formMethods } = useForm()
const { setValues, getFormData, getElFormExpose } = formMethods

const submit = async (): Promise<MenuCreatePayload | undefined> => {
  const elForm = await getElFormExpose()
  const valid = await elForm?.validate().catch(() => false)
  if (!valid) return
  const formData = (await getFormData()) as any
  // parentId 未选时后端默认 0（顶级）
  if (formData.parentId === undefined || formData.parentId === null || formData.parentId === '') {
    formData.parentId = 0
  }
  return formData as MenuCreatePayload
}

watch(
  () => props.currentRow,
  (value) => {
    if (!value) {
      // 新增：默认值由 schema 提供
      setValues({
        parentId: undefined,
        metaTitle: '',
        name: '',
        path: '',
        component: '',
        redirect: '',
        metaIcon: '',
        sortOrder: 0,
        status: 1,
        metaHidden: false,
        metaAlwaysShow: false,
        metaNoCache: false,
        metaBreadcrumb: true,
        metaAffix: false,
        metaNoTagsView: false
      })
      return
    }
    setValues({
      ...value,
      // 顶级菜单 parentId=0 在 TreeSelect 中要显示为「未选」
      parentId: value.parentId && value.parentId !== 0 ? value.parentId : undefined
    })
  },
  { deep: true, immediate: true }
)

defineExpose({ submit })
</script>

<template>
  <Form :rules="rules" @register="formRegister" :schema="formSchema" />
</template>
