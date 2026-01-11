import { KEYS } from "@/core/keys"
import { queryOptions } from "@tanstack/react-query"
import { fetchProducts } from "../api/crud"

export const productsQueryOptions = () =>
    queryOptions({
        queryKey: KEYS.products.findMany(),
        queryFn: fetchProducts
    })
