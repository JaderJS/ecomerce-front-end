import { KEYS } from "@/core/keys"
import { queryOptions } from "@tanstack/react-query"
import { fetchPosts } from "../api/crud"

export const postsQueryOptions = () =>
    queryOptions({
        queryKey: KEYS.posts.findMany(),
        queryFn:  fetchPosts
    })
