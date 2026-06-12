import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import api from '@/lib/api'
import { parseApiError } from '@/lib/errors'

export function useReportPreview(type) {
  return useQuery({
    queryKey: ['report-preview', type],
    queryFn: () => api.get('/reports/preview', { params: { type } }).then((r) => r.data.report),
  })
}

export function useGeneratedReports() {
  return useQuery({
    queryKey: ['reports'],
    queryFn: () => api.get('/reports').then((r) => r.data.reports),
  })
}

/** Download a stored report through the authenticated axios client. */
export async function downloadReport(id, type, format) {
  const res = await api.get(`/reports/${id}/download`, { responseType: 'blob' })
  const url = URL.createObjectURL(res.data)
  const a = document.createElement('a')
  a.href = url
  a.download = `discipline-${type}-report.${format}`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

/** Generate a report file, then immediately download it. */
export function useGenerateReport() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ type, format }) =>
      api.post('/reports/generate', { type, format }).then((r) => r.data.report),
    onSuccess: async (report, vars) => {
      qc.invalidateQueries({ queryKey: ['reports'] })
      await downloadReport(report.id, vars.type, vars.format)
      toast.success(`${vars.format.toUpperCase()} report downloaded`)
    },
    onError: (err) => toast.error(parseApiError(err).message),
  })
}
