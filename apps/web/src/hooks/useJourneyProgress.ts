import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../utils/api';
import type { JourneyStage, UserJourneyProgress } from '@destiny/shared';

export interface JourneyChecklistResponse {
  stages: JourneyStage[];
  progress: UserJourneyProgress;
  completionByStage: Record<number, number>;
}

const KEYS = {
  progress: ['journey-progress'] as const,
  checklist: ['journey-checklist'] as const,
};

export function useJourneyProgress() {
  return useQuery({
    queryKey: KEYS.progress,
    queryFn: () => api.get<{ data: UserJourneyProgress }>('/journey').then((r) => r.data),
  });
}

export function useJourneyChecklist() {
  return useQuery({
    queryKey: KEYS.checklist,
    queryFn: () => api.get<{ data: JourneyChecklistResponse }>('/journey/checklist').then((r) => r.data),
  });
}

export function useUpdateJourneyStage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (currentStage: number) => api.put('/journey/stage', { currentStage }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.progress });
      qc.invalidateQueries({ queryKey: KEYS.checklist });
      toast.success('Journey stage updated');
    },
    onError: () => toast.error('Could not update stage'),
  });
}

export function useSetJourneyTravelDate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (travelDate: string | null) => api.put('/journey/travel-date', { travelDate }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.progress });
      qc.invalidateQueries({ queryKey: KEYS.checklist });
      toast.success('Travel date saved');
    },
    onError: () => toast.error('Could not save travel date'),
  });
}

export function useToggleJourneyItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (itemId: string) => api.put('/journey/check', { itemId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.progress });
      qc.invalidateQueries({ queryKey: KEYS.checklist });
    },
    onError: () => toast.error('Could not update checklist item'),
  });
}
