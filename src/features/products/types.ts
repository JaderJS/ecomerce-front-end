type Variant = {
    id: string
    productId: string
    sku: string
    name: string
    stock: number
    price: number
    currency: string,
    createdAt: string
    attributes?: Record<string, any>

    categories: {
        variantId: string,
        itemId: number

        variant: Variant
        item: {
            id: number
            variantCategoryId: number
            value: string

            category: {
                id: number
                name: string
            }
        }
    }[]
}

export type Product = {
    id: string,
    name: string
    slug: string
    createdAt: string
    updatedAt: string
    attributes?: Record<string, any>
    description?: string

    variants: Variant[]
    variantCategories: {
        id: number
        name: string
        items: {
            id: number
            value: string
            variantCategoryId: number
        }[]
    }[]
}