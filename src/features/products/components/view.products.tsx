import { useSuspenseQuery } from "@tanstack/react-query"
import { productsQueryOptions } from "../hooks/use.products"
import { Button } from "@/components/ui/button"
import { useUpsertProduct } from "../hooks/use.upsert.product"
import { Card } from "@/components/ui/card"
import { Link } from "@tanstack/react-router"

export const ViewProducts = () => {
    const { data } = useSuspenseQuery(productsQueryOptions())

    const { mutate: upsertProductFn } = useUpsertProduct()

    const handleNewProduct = () => {
        upsertProductFn({
            data: {
                name: 'Produto teste',
                description: 'Descrição teste',
                variants: [{ id: 'v1', sku: 'sku1', name: 'Variante 1', price: 100, attributes: {}, stock: 10 }]
            }
        })
    }

    return (
        <section className="flex flex-col gap-4 p-8">
            <Button onClick={handleNewProduct}>Criar novo produto</Button>

            <div className="grid grid-cols-6">
                {data.products.map((product) => (
                    <Card key={product.id} className="p-4">
                        <p className="text-xl">{product.name}</p>
                        <span className="text-sm">{product.description}</span>
                        <Button asChild variant={"outline"}>
                            <Link to="/products/$id" params={{ id: product.id }}>
                                Ver mais
                            </Link>
                        </Button>
                    </Card>
                ))}
            </div>
        </section>
    )
}