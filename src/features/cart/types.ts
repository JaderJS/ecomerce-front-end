export type IItems = {
    productId?: string
    variantId: string
    price: number
    quantity: number
}

export type ICart = {
    id?: string
    items: IItems[]
    total: number
}