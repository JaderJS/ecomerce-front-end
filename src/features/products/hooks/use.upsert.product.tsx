// src/features/products/hooks/use.products.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { upsertProduct } from '../api/crud'
import { KEYS } from '@/core/keys'
import { toast } from 'sonner'

export function useUpsertProduct() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: upsertProduct,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: KEYS.products.findMany() })
        },
        onError: (error: any) => {
            const message =
                error ??
                error?.response?.data?.message ??
                error?.message ??
                'Erro inesperado'
            toast.error(message)
        },
    })
}
