import { UpsertProductSchema } from "../schemas/upsert.product.schema"

export const defaultNewProduct = () => {
    const newProduct: UpsertProductSchema = {
        name: "Novo produto",
        slug: "new-product" + new Date().toISOString(),
        variants: [
            {
                name: "Padrão",
                sku: "SKU-" + Math.random().toString(36).substring(2, 8).toUpperCase(),
                price: 0,
                currency: "BRL",
                stock: 0,
                categories: []
            }
        ]
    }

    return newProduct

}