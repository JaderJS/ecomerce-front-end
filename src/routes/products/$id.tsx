import { UpsertProduct } from '@/features/products/components/upsert.product'
import { getProductsByIdQueryOptions } from '@/features/products/hooks/use.product'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/products/$id')({
  loader: async ({ context, params }) => {
    try {
      await context.queryClient.ensureQueryData(
        getProductsByIdQueryOptions(params.id)
      )
    } catch (err: any) {
      // if (err?.response?.status === 404) {
      //   throw redirect({ to: "/products" })
      // }
      throw err
    }
  },
  errorComponent: ProductError,
  component: RouteComponent,
})

function RouteComponent() {

  const { id } = Route.useParams()

  return <UpsertProduct id={id} />
}

function ProductError({ error }: { error: unknown }) {
  if ((error as any)?.response?.status === 404) {
    return (
      <div className="p-6">
        <h2 className="text-xl font-semibold">Produto não encontrado</h2>
        <p className="text-muted-foreground">
          Esse produto não existe ou foi removido.
        </p>
      </div>
    )
  }
  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold">Erro inesperado</h2>
      <pre className="text-sm">{String(error)}</pre>
      <pre className='text-sm'>Server: {JSON.stringify((error as any)?.response?.data, null, 2)}</pre>
    </div>
  )
}
