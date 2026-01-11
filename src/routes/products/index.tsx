import { ViewProducts } from '@/features/products/components/view.products'
import { productsQueryOptions } from '@/features/products/hooks/use.products'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/products/')({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(productsQueryOptions())
  },
  head: () => ({
    meta: [{ title: 'Products' }],
  }),
  component: ViewProducts,
})
