import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { barberBlockService } from '../services';

const keys = {
  myBlocks: ['barber-blocks', 'my'] as const,
  availability: (barberId: number, date: string) =>
    ['barber-availability', barberId, date] as const,
};

export function useMyBlocks() {
  return useQuery({
    queryKey: keys.myBlocks,
    queryFn: () => barberBlockService.getMyBlocks(),
  });
}

export function useCreateBlock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: barberBlockService.createBlock,
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.myBlocks }),
  });
}

export function useDeleteBlock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => barberBlockService.deleteBlock(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.myBlocks }),
  });
}

export function useBarberAvailability(barberId: number | null, date: string | null) {
  return useQuery({
    queryKey: keys.availability(barberId ?? 0, date ?? ''),
    queryFn: () => barberBlockService.getAvailability(barberId!, date!),
    enabled: !!barberId && !!date,
  });
}
