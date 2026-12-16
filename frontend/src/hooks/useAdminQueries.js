import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminService } from '@/services/adminService';

export function useAdminDashboard() {
  return useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: adminService.getDashboard,
  });
}

export function useAdminCategories() {
  return useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: adminService.getCategories,
  });
}

export function useAdminVideos(params) {
  return useQuery({
    queryKey: ['admin', 'videos', params],
    queryFn: () => adminService.getVideos(params),
  });
}

export function useAdminCourses(params) {
  return useQuery({
    queryKey: ['admin', 'courses', params],
    queryFn: () => adminService.getCourses(params),
  });
}

export function useAdminLessons(courseId) {
  return useQuery({
    queryKey: ['admin', 'lessons', courseId || 'all'],
    queryFn: () => adminService.getLessons(courseId),
  });
}

export function useAdminNotes(params) {
  return useQuery({
    queryKey: ['admin', 'notes', params],
    queryFn: () => adminService.getNotes(params),
  });
}

export function useAdminEnquiries(params) {
  return useQuery({
    queryKey: ['admin', 'enquiries', params],
    queryFn: () => adminService.getEnquiries(params),
  });
}

export function useAdminSettings() {
  return useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: adminService.getSettings,
  });
}

export function useInvalidateAdminAndPublic() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ['admin'] });
    queryClient.invalidateQueries({ queryKey: ['public'] });
  };
}

export function useAdminMutation(mutationFn) {
  const invalidateAll = useInvalidateAdminAndPublic();
  return useMutation({
    mutationFn,
    onSuccess: invalidateAll,
  });
}
