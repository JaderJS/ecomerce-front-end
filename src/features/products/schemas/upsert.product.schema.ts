import z from "zod"

const variantSchema = z.object({
    id: z.string().optional(),
    sku: z.string().min(1, "SKU é obrigatório"),
    name: z.string().optional(),
    stock: z.number(),
    price: z.number(),
    currency: z.string(),
    attributes: z.any().optional(),
    inventory: z.record(z.string(), z.any()).optional(),
    categories: z.array(z.object({
        categoryId: z.number(),
        variantId: z.string(),
        itemId: z.number(),
    })),
})

const gallerySchema = z.object({
    id: z.number(),
    pathUrl: z.string(),
    mimetype: z.string()
})

export const upsertProductSchema = z.object({
    id: z.string().optional(),
    name: z.string().min(1, "Nome é obrigatório"),
    slug: z.string().min(1, "Slug é obrigatório"),
    description: z.string().optional(),
    skuGroupId: z.string().nullable().optional(),
    attributes: z.any().optional(),
    categories: z.string().optional(),
    collections: z.string().optional(),
    variants: z.array(variantSchema),
    gallery: z.array(gallerySchema)
})

export type UpsertProductSchema = z.infer<typeof upsertProductSchema>