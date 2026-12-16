import { useMutation, useQuery } from '@tanstack/react-query';
import { publicService } from '@/services/publicService';
import { DEFAULT_SITE_SETTINGS } from '@/utils/siteDefaults';

export function usePublicSettings() {
  return useQuery({
    queryKey: ['public', 'settings'],
    queryFn: publicService.getPublicSettings,
    placeholderData: DEFAULT_SITE_SETTINGS,
    retry: false,
  });
}

export function useHomeData() {
  return useQuery({
    queryKey: ['public', 'home'],
    queryFn: publicService.getHomeData,
    retry: false,
  });
}

export function useCategories(scope) {
  return useQuery({
    queryKey: ['public', 'categories', scope || 'all'],
    queryFn: () => publicService.getCategories(scope),
    retry: false,
  });
}

export function useVideos(params) {
  return useQuery({
    queryKey: ['public', 'videos', params],
    queryFn: () => publicService.getVideos(params),
    retry: false,
  });
}

export function useCourses(params) {
  return useQuery({
    queryKey: ['public', 'courses', params],
    queryFn: () => publicService.getCourses(params),
    retry: false,
  });
}

export function useCourseDetails(slug) {
  return useQuery({
    queryKey: ['public', 'course', slug],
    queryFn: () => publicService.getCourseBySlug(slug),
    enabled: Boolean(slug),
    retry: false,
  });
}

export function useNotes(params) {
  return useQuery({
    queryKey: ['public', 'notes', params],
    queryFn: () => publicService.getNotes(params),
    retry: false,
  });
}

export function useSubmitEnquiry() {
  return useMutation({
    mutationFn: publicService.submitEnquiry,
  });
}
