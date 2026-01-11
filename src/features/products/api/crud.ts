import { createServerFn } from "@tanstack/react-start"
import { Product } from "../types"
import { api } from "@/lib/axios"
import z from "zod"

export const fetchProducts = createServerFn({ method: "GET" }).handler(async () => {
    const { data } = await api.get<{ products: Product[] }>(`/products`)
    return data
})

export const fetchProductsById = createServerFn({ method: "GET" })
    .inputValidator(z.object({ id: z.string() }))
    .handler(async (ctx) => {
        const { data } = await api.get<{ product: Product }>(`/products/${ctx.data.id}`)
        return data
    })

export const upsertProduct = createServerFn({ method: "POST" })
    .inputValidator((data) => data)
    .handler(async (ctx) => {
        const { data } = await api.post<{ product: Product }>(`/products`, ctx.data).catch((error) => {
            throw (`Erro ao criar o produto ${error}`)
        })
        return data
    })

export const upsertProductVariantCategories = createServerFn({ method: "POST" })
    .inputValidator((data) => data)
    .handler(async (ctx) => {
        const { data } = await api.post<{ productVariantCategory: { id: number, name: string } }>(`/products/variants/categories`, ctx.data).catch((error) => {
            throw (`Erro ao criar categoria do produto ${error}`)
        })
        return data
    })

export const upsertProductVariantCategoriesItem = createServerFn({ method: "POST" })
    .inputValidator((data) => data)
    .handler(async (ctx) => {
        console.log(ctx.data)
        const { data } = await api.post<{ productVariantCategoryItem: { id: number, value: string, variantCategoryId: number } }>(`/products/variants/categories/items`, ctx.data).catch((error) => {
            throw (`Erro ao criar categoria do produto ${error}`)
        })
        return data
    })