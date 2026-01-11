// src/features/products/hooks/use.products.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {  upsertProductVariantCategoriesItem } from '../api/crud'
import { KEYS } from '@/core/keys'
import { toast } from 'sonner'

export function useUpsertProductVariantCategoriesItem({ productId }: { productId?: string } = {}) {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: upsertProductVariantCategoriesItem,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: !!productId ? KEYS.products.getById(productId) : KEYS.products.findMany() })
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
