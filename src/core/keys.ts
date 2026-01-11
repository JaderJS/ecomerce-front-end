export const KEYS = {
    products: {
        findMany: () => {
            return [`find-many-products`] as const
        },
        getById: (id: string) => {
            return [...KEYS.products.findMany(), id] as const
        }
    } as const,

    posts: {
        findMany: () => {
            return [`find-many-posts`] as const
        },
        getById: (id: string) => {
            return [...KEYS.products.findMany(), id] as const
        }
    } as const
} as const