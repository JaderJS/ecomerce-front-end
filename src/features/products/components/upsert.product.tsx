import { useFieldArray, useForm, UseFormReturn } from "react-hook-form"
import { zodResolver } from '@hookform/resolvers/zod';
import { UpsertProductSchema, upsertProductSchema } from "@/features/products/schemas/upsert.product.schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getProductsByIdQueryOptions } from "../hooks/use.product";
import { defaultNewProduct } from "../constants/constants.product";
import { SortableItem, SortableRoot } from "./sub.product/sub.products";
import { Separator } from "@/components/ui/separator";
import { ChevronDownIcon, Trash } from "lucide-react";
import { Product } from "../types";
import { useHydrated } from "@tanstack/react-router";
import { CustomSelect, CustomSelectContent, CustomSelectList, CustomSelectSearch, CustomSelectTrigger } from "@/components/ui/custom-select";
import { useEffect, useId, useRef, useState } from "react";
import { useUpsertProductVariantCategories } from "../hooks/use.upsert.product.variant.categoires";
import { useUpsertProductVariantCategoriesItem } from "../hooks/use.upsert.product.variant.categories.item";
import loadsh from "lodash"
import { toast } from "sonner";
import { useUpsertProduct } from "@/features/products/hooks/use.upsert.product";
import { MarkdownEditor } from "@/features/markdown/components/markdown";
import { BaseGalleryItem, Gallery, GalleryContent, GalleryDropzone, GalleryPreview, GalleryToolbar } from "@/features/gallery/components/gallery";

const img = "https://prefeitura.rio/wp-content/uploads/2021/12/WhatsApp-Image-2021-12-16-at-16.42.03.jpeg"

interface UpsertProductProps {
    id: string
}

export const UpsertProduct = ({ id }: UpsertProductProps) => {

    const { data } = useSuspenseQuery(getProductsByIdQueryOptions(id))
    const { mutateAsync: upsertProductFn } = useUpsertProduct()

    const form = useForm<UpsertProductSchema>({
        resolver: zodResolver(upsertProductSchema),
        defaultValues: {
            id: data.product.id,
            name: data.product.name,
            slug: data.product.slug,
            variants: data.product.variants.map(variant => ({
                id: variant.id,
                name: variant.name,
                sku: variant.sku,
                price: variant.price,
                stock: variant.stock,
                currency: variant.currency,
                categories: variant.categories.map((c) => ({
                    itemId: c.itemId,
                    variantId: c.variantId,
                    categoryId: c.item.variantCategoryId
                }))
            })),
            description: data.product.description || '',
        }
    })

    const { fields, append, remove, move } = useFieldArray({ control: form.control, name: "variants", keyName: "key" });


    const submit = (data: UpsertProductSchema) => {
        upsertProductFn({ data: data })
    }

    const newVariant = defaultNewProduct().variants.at(-1)!

    const handleSubmit = useRef(loadsh.debounce(submit, 1500))


    const hydrated = useHydrated()
    if (!hydrated) return null

    return (
        <section className="p-8">

            <Debug form={form} />

            <Form {...form}>
                <form onSubmit={form.handleSubmit(submit)}>
                    <article>

                        <div className="grid grid-cols2 gap-4">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Nome</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                onChange={(event) => {
                                                    field.onChange(event.target.value)
                                                    form.handleSubmit(handleSubmit.current)()
                                                }}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="slug"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Slug</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                placeholder="slug-produto"
                                                onChange={(event) => {
                                                    field.onChange(event.target.value)
                                                    form.handleSubmit(handleSubmit.current)()
                                                }}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Descrição</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            {...field}
                                            placeholder="Descrição do produto"
                                            onChange={(e) => {
                                                field.onChange(e.target.value)
                                                form.handleSubmit(handleSubmit.current)()
                                            }}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Descrição</FormLabel>
                                    <FormControl>
                                        <MarkdownEditor value={field.value ?? ""} onChange={field.onChange} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="categories"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Categorias (csv ids)</FormLabel>
                                    <FormControl>
                                        <Input placeholder="1,2,3" {...field} />
                                    </FormControl>
                                </FormItem>
                            )}
                        />

                        <FormGallery form={form} onAutoSave={handleSubmit.current} product={data.product} />

                    </article>

                    <Separator className="my-4" />
                    <div className="flex flex-col items-center justify-between">
                        <span className="flex-1 font-medium text-lg">Variantes</span>
                        <Button className="flex-1" type="button" variant="outline" onClick={() => append(newVariant)}>
                            + Adicionar variante
                        </Button>
                    </div>



                    <SortableRoot
                        items={fields.map(f => ({ ...f, id: f.id ?? f.key }))}
                        classname="grid grid-cols-3 gap-3"
                        onMove={(from, to) => {
                            move(from, to)
                        }}
                    >
                        {fields.map((field, index) => (
                            <SortableItem key={field.id ?? field.key} id={field.id ?? field.key} order={index} showHandle>

                                <FormField
                                    control={form.control}
                                    name={`variants.${index}.sku` as const}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>SKU</FormLabel>
                                            <FormControl>
                                                <Input {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name={`variants.${index}.name` as const}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Nome</FormLabel>
                                            <FormControl>
                                                <Input {...field} />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name={`variants.${index}.sku` as const}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>SKU</FormLabel>
                                            <FormControl>
                                                <Input {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormVariantCategory form={form} product={data.product} index={index} onAutoSave={handleSubmit.current} />

                                <FormField
                                    control={form.control}
                                    name={`variants.${index}.price` as const}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Preço</FormLabel>
                                            <FormControl>
                                                <Input {...field} />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name={`variants.${index}.stock` as const}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Estoque</FormLabel>
                                            <FormControl>
                                                <Input {...field} />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />

                                <div className="flex justify-end items-left py-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={() => remove(index)}
                                    >
                                        <Trash />
                                    </Button>
                                </div>
                                {/* resto do form */}
                            </SortableItem>
                        ))}
                    </SortableRoot>

                    {/* <Button type="submit">Salvar</Button> */}

                </form>
            </Form>

        </section>

    )
}

interface BaseFormUpsertProductProps {
    form: UseFormReturn<UpsertProductSchema>
    onAutoSave: (data: any) => void
    product: Product
    index: number
}

const FormVariantCategory = ({ form, product, index, onAutoSave }: BaseFormUpsertProductProps) => {

    const options = product.variantCategories.map(v => ({ id: String(v.id), label: v.name }))

    const items = product.variantCategories.find((variantCategory) => variantCategory.id === Number(form.watch(`variants.${index}.categories.${0}.categoryId`)))?.items || []

    const { mutateAsync: upsertProductVariantCategoriesFn } = useUpsertProductVariantCategories({ productId: product.id })
    const { mutateAsync: upsertProductVariantCategoriesItemFn } = useUpsertProductVariantCategoriesItem({ productId: product.id })

    const id = useId()

    return (
        <div>
            <CustomSelect
                options={options}
                value={String(form.watch(`variants.${index}.categories.${0}.categoryId`))}
                onValueChange={(value) => {
                    form.setValue(`variants.${index}.categories.${0}.categoryId`, Number(value))
                    const variant = form.getValues(`variants.${index}`)
                    form.setValue(`variants.${index}.categories.${0}.variantId`, variant?.id ?? id)
                    form.handleSubmit(onAutoSave)()
                }}
                onCreate={async (option) => {
                    const res = await upsertProductVariantCategoriesFn({
                        data: { name: option.label }
                    })
                    return {
                        id: String(res.productVariantCategory.id),
                        label: res.productVariantCategory.name
                    }
                }}
            >
                <CustomSelectTrigger>
                    <Button variant="outline" className="w-full justify-between">
                        {options.find(option => Number(option.id) === form.watch(`variants.${index}.categories.${0}.categoryId`))?.label ?? "Selecione"}
                        <ChevronDownIcon size={16} />
                    </Button>
                </CustomSelectTrigger>
                <CustomSelectContent>
                    <CustomSelectSearch />
                    <CustomSelectList />
                </CustomSelectContent>
            </CustomSelect>

            <CustomSelect
                value={String(form.watch(`variants.${index}.categories.${0}.itemId`))}
                onValueChange={(value) => {
                    form.setValue(`variants.${index}.categories.${0}.itemId`, Number(value))
                    form.handleSubmit(onAutoSave)()
                }}
                options={items.map((i) => ({ id: String(i.id), label: i.value }))}
                onCreate={async (option) => {
                    const res = await upsertProductVariantCategoriesItemFn({
                        data: { value: option.label, variantCategoryId: form.watch(`variants.${index}.categories.${0}.itemId`) }
                    })
                    return {
                        id: String(res.productVariantCategoryItem.id),
                        label: res.productVariantCategoryItem.value
                    }
                }}
            >
                <CustomSelectTrigger>
                    <Button variant="outline" className="w-full justify-between">
                        {items
                            .map((i) => ({ id: String(i.id), label: i.value }))
                            .find(option => Number(option.id) === form.watch(`variants.${index}.categories.${0}.itemId`))?.label ?? "Selecione"}
                        <ChevronDownIcon size={16} />
                    </Button>
                </CustomSelectTrigger>
                <CustomSelectContent>
                    <CustomSelectSearch />
                    <CustomSelectList />
                </CustomSelectContent>
            </CustomSelect>
        </div>
    )
}

const FormGallery = ({ form }: Omit<BaseFormUpsertProductProps, "index">) => {

    const { fields } = useFieldArray({ control: form.control, name: `gallery` })

    const [gallery, setGallery] = useState<BaseGalleryItem[]>([{ id: "a", url: "https://ufsb.edu.br/residenciapedagogica/images/phocagallery/galeria2/thumbs/phoca_thumb_l_image03_grd.png" }])

    return (
        <>
            <Gallery
                value={gallery}
                onChange={setGallery}
                onUpload={async (file) => {
                    // upload to server, return { id, url, name }
                    const form = new FormData()
                    form.append("file", file)
                    const res = await fetch("/api/upload", { method: "POST", body: form })
                    const json = await res.json()
                    return { id: json.id, url: json.url, name: file.name }
                }}
                maxItems={10}
            >
                <div className="space-y-2 border rounded-lg">
                    <GalleryToolbar />
                    <GalleryDropzone />
                    <GalleryContent />
                    <GalleryPreview />
                </div>
            </Gallery>
        </>
    )
}

const Debug = ({ form }: Pick<BaseFormUpsertProductProps, 'form'>) => {

    useEffect(() => {
        const errors = form.formState.errors
        if (errors === undefined) return
        toast.error(<pre className="text-[0.5rem]">{JSON.stringify(errors, null, 1)}</pre>)
    }, [form.formState.errors])

    return null
}