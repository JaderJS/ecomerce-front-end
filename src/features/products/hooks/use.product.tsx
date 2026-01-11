import { KEYS } from "@/core/keys"
import { queryOptions } from "@tanstack/react-query"
import { fetchProductsById } from "../api/crud"

export const useGetProductById = () => { }


export const getProductsByIdQueryOptions = (id: string) =>
    queryOptions({
        queryKey: KEYS.products.getById(id),
        queryFn: fetchProductsById.bind(null, { data: { id } }),
    })
