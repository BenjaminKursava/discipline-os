import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { officeApi } from './api'
import { parseApiError } from '@/lib/errors'

const onErr = (err) => toast.error(parseApiError(err).message)

/* Attendance ------------------------------------------------------------- */

export function useAttendanceToday() {
  return useQuery({ queryKey: ['attendance', 'today'], queryFn: officeApi.attendanceToday })
}

function useAttendanceMutation(fn, successMsg) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: (attendance) => {
      qc.setQueryData(['attendance', 'today'], attendance)
      if (successMsg) toast.success(successMsg)
    },
    onError: onErr,
  })
}

export const useCheckIn = () => useAttendanceMutation(officeApi.checkIn, 'Checked in')
export const useCheckOut = () => useAttendanceMutation(officeApi.checkOut, 'Checked out')
export const useStartBreak = () => useAttendanceMutation(officeApi.startBreak, 'Break started')
export const useStopBreak = () => useAttendanceMutation(officeApi.stopBreak, 'Break ended')

/* Office tasks ----------------------------------------------------------- */

export function useOfficeTasks() {
  return useQuery({ queryKey: ['office-tasks'], queryFn: officeApi.tasks })
}

function useOfficeTaskMutation(fn, msg) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['office-tasks'] })
      if (msg) toast.success(msg)
    },
    onError: onErr,
  })
}

export const useCreateOfficeTask = () => useOfficeTaskMutation(officeApi.createTask, 'Task created')
export const useUpdateOfficeTask = () => useOfficeTaskMutation(officeApi.updateTask, 'Task updated')
export const useDeleteOfficeTask = () => useOfficeTaskMutation(officeApi.deleteTask, 'Task deleted')
export const useCompleteOfficeTask = () => useOfficeTaskMutation(officeApi.completeTask)

/* Meetings --------------------------------------------------------------- */

export function useMeetings() {
  return useQuery({ queryKey: ['meetings'], queryFn: officeApi.meetings })
}

export function useCreateMeeting() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: officeApi.createMeeting,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['meetings'] })
      toast.success('Meeting scheduled')
    },
    onError: onErr,
  })
}

export function useDeleteMeeting() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: officeApi.deleteMeeting,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['meetings'] })
      toast.success('Meeting deleted')
    },
    onError: onErr,
  })
}

/* Team (manager/admin) --------------------------------------------------- */

export function useTeam() {
  return useQuery({ queryKey: ['team'], queryFn: officeApi.team })
}

export function useTeamReport() {
  return useQuery({ queryKey: ['team', 'report'], queryFn: officeApi.teamReport })
}

export function useAssignTask() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: officeApi.assignTask,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['team'] })
      toast.success('Task assigned')
    },
    onError: onErr,
  })
}
