import { createServerFn } from "@tanstack/react-start"

export type PostType = {
    id: string
    title: string
    body: string
}

export const getAllPosts = async () => {
    const data = await fetch("https://jsonplaceholder.typicode.com/posts")
        .then((res) => res.json())
    return data as Array<PostType>
}

export const fetchPosts = createServerFn({ method: "GET" }).handler(async () => {
    const data = await fetch("https://jsonplaceholder.typicode.com/posts")
        .then((res) => res.json())
    return data as Array<PostType>
})