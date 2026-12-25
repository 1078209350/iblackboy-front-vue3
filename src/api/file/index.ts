import request from '@/axios'
import type { UploadFileResult } from './types'

// 上传图片 - 对接后端 POST /api/file/upload（multipart/form-data，字段名 file）
export const uploadFileApi = (file: File): Promise<IResponse<UploadFileResult>> => {
  const formData = new FormData()
  formData.append('file', file)
  return request.post({
    url: '/api/file/upload',
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}
