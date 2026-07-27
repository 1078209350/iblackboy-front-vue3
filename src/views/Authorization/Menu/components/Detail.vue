<script setup lang="tsx">
import { PropType, ref } from 'vue'
import { Descriptions, DescriptionsSchema } from '@/components/Descriptions'
import { Icon } from '@/components/Icon'
import { ElTag } from 'element-plus'
import { useI18n } from '@/hooks/web/useI18n'
import type { MenuVO } from '@/api/menu/types'

const { t } = useI18n()

defineProps({
  currentRow: {
    type: Object as PropType<MenuVO>,
    default: () => undefined
  }
})

const renderTag = (enable?: boolean) => {
  return <ElTag type={!enable ? 'danger' : 'success'}>{enable ? '启用' : '禁用'}</ElTag>
}

const renderStatus = (status: number) => {
  return <ElTag type={status === 0 ? 'danger' : 'success'}>{status === 1 ? '启用' : '禁用'}</ElTag>
}

const detailSchema = ref<DescriptionsSchema[]>([
  {
    field: 'component',
    label: '菜单类型',
    span: 24,
    slots: {
      default: (data) => {
        const comp = data.component
        if (comp === '#') return <>顶级目录</>
        if (comp === '##') return <>子目录</>
        return <>菜单</>
      }
    }
  },
  {
    field: 'parentId',
    label: '父级菜单',
    slots: {
      default: (data) => <>{data.parentId && data.parentId !== 0 ? `ID: ${data.parentId}` : '顶级'}</>
    }
  },
  {
    field: 'metaTitle',
    label: '菜单名称',
    slots: {
      default: (data) => {
        const title = t(data.metaTitle)
        return <>{title !== data.metaTitle ? title : data.metaTitle}</>
      }
    }
  },
  {
    field: 'name',
    label: '组件名称'
  },
  {
    field: 'path',
    label: '路径'
  },
  {
    field: 'component',
    label: '组件',
    slots: {
      default: (data) => {
        const comp = data.component
        return <>{comp === '#' ? '顶级目录' : comp === '##' ? '子目录' : comp}</>
      }
    }
  },
  {
    field: 'redirect',
    label: '重定向',
    slots: {
      default: (data) => <>{data.redirect || '-'}</>
    }
  },
  {
    field: 'metaIcon',
    label: '图标',
    slots: {
      default: (data) => {
        const icon = data.metaIcon
        if (icon) return <Icon icon={icon} />
        return null
      }
    }
  },
  {
    field: 'sortOrder',
    label: '排序',
    slots: {
      default: (data) => <>{data.sortOrder ?? 0}</>
    }
  },
  {
    field: 'status',
    label: '菜单状态',
    slots: {
      default: (data) => renderStatus(data.status)
    }
  },
  {
    field: 'metaHidden',
    label: '是否隐藏',
    slots: {
      default: (data) => renderTag(data.metaHidden)
    }
  },
  {
    field: 'metaAlwaysShow',
    label: '是否一直显示',
    slots: {
      default: (data) => renderTag(data.metaAlwaysShow)
    }
  },
  {
    field: 'metaNoCache',
    label: '是否清除缓存',
    slots: {
      default: (data) => renderTag(data.metaNoCache)
    }
  },
  {
    field: 'metaBreadcrumb',
    label: '是否显示面包屑',
    slots: {
      default: (data) => renderTag(data.metaBreadcrumb)
    }
  },
  {
    field: 'metaAffix',
    label: '是否固定标签页',
    slots: {
      default: (data) => renderTag(data.metaAffix)
    }
  },
  {
    field: 'metaNoTagsView',
    label: '是否隐藏标签页',
    slots: {
      default: (data) => renderTag(data.metaNoTagsView)
    }
  }
])
</script>

<template>
  <Descriptions :schema="detailSchema" :data="currentRow || {}" />
</template>