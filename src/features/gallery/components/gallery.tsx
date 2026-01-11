import { Button } from "@/components/ui/button"
import { Columns, Grid, ImageIcon, List, Plus, Trash } from "lucide-react"
import { createContext, forwardRef, ReactNode, useContext, useEffect, useRef, useState } from "react"

export type BaseGalleryItem = {
    id: string
    url: string
    name?: string
    file?: File | null
    uploading?: boolean
    progress?: number
}


type GalleryContext = {
    items: BaseGalleryItem[]
    setItems: (items: BaseGalleryItem[]) => void
    addFiles: (files: FileList | File[]) => void
    remove: (id: string) => void
    uploadHandler?: (file: File) => Promise<{ id: string, url: string, name?: string }>
    mode: "grid" | "list" | "carousel"
    setMode: (m: GalleryContext["mode"]) => void
    openPreview: (item: BaseGalleryItem) => void
    closePreview: () => void
    previewItem?: BaseGalleryItem | null
    maxItems?: number
}

const GalleryContext = createContext<GalleryContext | null>(null)

export const useGallery = () => {
    const ctx = useContext(GalleryContext)
    if (!ctx) throw new Error("useGallery must be used within GalleryRoot")
    return ctx
}

const uid = () => Math.random().toString(36).slice(2, 9)

export const Gallery = <T extends BaseGalleryItem>({
    children,
    value,
    onChange,
    onUpload,
    maxItems
}: {
    children: ReactNode
    value?: T[]
    onChange?: (items: T[]) => void
    onUpload?: (file: File) => Promise<{ id: string, url: string, name?: string }>
    maxItems?: number
}) => {

    const [internalItems, setInternalItems] = useState<T[]>(value ?? [])

    useEffect(() => {
        if (value) setInternalItems(value)
    }, [value?.length])

    const items = value ?? internalItems

    const setItems = (next: T[]) => {
        if (onChange) onChange(next)
        if (!value) setInternalItems(next)
    }

    const addFiles = async (filesArg: FileList | File[]) => {
        const files = Array.from(filesArg)
        const created: BaseGalleryItem[] = files.map((file) => ({
            id: uid(),
            name: file.name,
            file,
            url: URL.createObjectURL(file),
            uploading: !!onUpload,
            progress: onUpload ? 0 : undefined,
        }))

        setItems([...items, ...created] as T[])

        // if (onUpload) {
        //     // sequential uploads (simple) — you can parallelize if wanted
        //     for (const it of created) {
        //         try {
        //             // show uploading
        //             // setItems((prev) => prev.map((p) => (p.id)))
        //             setItems((prev) => prev.map((p) => (p.id === it.id ? { ...p, uploading: true, progress: 0 } : p)))
        //             const res = await onUpload(it.file!)
        //             // replace item
        //             setItems((prev) => prev.map((p) => (p.id === it.id ? { ...p, id: res.id, url: res.url, name: res.name, uploading: false, progress: 100, file: undefined } : p)))
        //         } catch (err) {
        //             // mark as failed (keep object)
        //             setItems((prev) => prev.map((p) => (p.id === it.id ? { ...p, uploading: false, progress: 0 } : p)))
        //             console.error("Upload failed", err)
        //         }
        //     }
        // }
    }

    const remove = (id: string) => {
        setItems(items.filter((i) => i.id !== id))
    }

    const [mode, setMode] = useState<GalleryContext["mode"]>("grid")
    const [previewItem, setPreviewItem] = useState<T | null>(null)

    const openPreview = (item: T) => setPreviewItem(item)
    const closePreview = () => setPreviewItem(null)

    return (
        <GalleryContext.Provider
            value={{
                items: items,
                setItems: setItems as (next: BaseGalleryItem[]) => void,
                addFiles: addFiles,
                remove: remove,
                uploadHandler: onUpload,
                mode: mode,
                setMode: setMode,
                openPreview: openPreview as (item: BaseGalleryItem) => void,
                closePreview: closePreview,
                previewItem: previewItem,
                maxItems: maxItems,
            }}
        >
            {children}
        </GalleryContext.Provider>
    )
}

export const GalleryDropzone = forwardRef<HTMLDivElement, { accept?: string; className?: string }>((props, ref) => {
    const { addFiles, items, maxItems } = useGallery()
    const inputRef = useRef<HTMLInputElement | null>(null)
    const [over, setOver] = useState(false)

    const onFiles = (files: FileList | null) => {
        if (!files) return
        if (maxItems && items.length + files.length > maxItems) {
            console.warn("exceeds max items")
            return
        }
        addFiles(files)
    }

    return (
        <div
            ref={ref}
            className={`border border-dashed rounded p-3 flex items-center justify-center gap-3 ${over ? "bg-muted/10" : ""} ${props.className ?? ""}`}
            onDragOver={(e) => {
                e.preventDefault()
                setOver(true)
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
                e.preventDefault()
                setOver(false)
                onFiles(e.dataTransfer.files)
            }}
        >
            <input
                ref={inputRef}
                type="file"
                accept={props.accept ?? "image/*"}
                multiple
                className="hidden"
                onChange={(e) => onFiles(e.target.files)}
            />
            <div className="flex gap-2 items-center">
                <ImageIcon />
                <div>
                    <div className="text-sm">Arraste e solte imagens ou arquivos</div>
                    <Button variant="ghost" size="sm" onClick={() => inputRef.current?.click()}>
                        <Plus size={12} /> Upload
                    </Button>
                </div>
            </div>
        </div>
    )
})
GalleryDropzone.displayName = "GalleryDropzone"

export const GalleryToolbar = ({ showRemoveAll = true }: { showRemoveAll?: boolean }) => {
    const { items, setItems, setMode, mode, openPreview } = useGallery()
    return (
        <div className="flex gap-2 items-center m-2">
            <div className="flex gap-1">
                <Button
                    size="sm"
                    variant={mode === "grid" ? "secondary" : "ghost"}
                    onClick={() => setMode("grid")}
                >
                    <Grid size={16} />
                </Button>
                <Button
                    size="sm"
                    variant={mode === "list" ? "secondary" : "ghost"}
                    onClick={() => setMode("list")}
                >
                    <List size={16} />
                </Button>
                <Button
                    size="sm"
                    variant={mode === "carousel" ? "secondary" : "ghost"}
                    onClick={() => setMode("carousel")}
                >
                    <Columns size={16} />
                </Button>
            </div>

            <div className="ml-auto flex gap-2">
                <Button
                    size="sm"
                    variant="outline"
                    onClick={() => items.length && openPreview(items[0])}
                >
                    Preview
                </Button>

                {showRemoveAll && (
                    <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => setItems([])}
                    >
                        Remover tudo
                    </Button>
                )}
            </div>
        </div>
    )
}

export const GalleryContent = ({ className = "" }: { className?: string }) => {
    const { items, mode } = useGallery()

    if (mode === "list") {
        return (
            <div className={`flex flex-col gap-2 ${className}`}>
                {items.map((it) => (
                    <GalleryItemView key={it.id} item={it} />
                ))}
            </div>
        )
    }

    if (mode === "carousel") {
        return (
            <div className={`overflow-x-auto flex gap-2 py-2 ${className}`}>
                {items.map((it) => (
                    <div key={it.id} className="min-w-40">
                        <GalleryItemView item={it} />
                    </div>
                ))}
            </div>
        )
    }

    // default: grid
    return (
        <div className={`grid grid-cols-3 gap-2 ${className}`}>
            {items.map((it) => (
                <GalleryItemView key={it.id} item={it} />
            ))}
        </div>
    )
}

export const GalleryItemView = ({ item }: { item: BaseGalleryItem }) => {
    const { remove, items, setItems, openPreview } = useGallery()
    const ref = useRef<HTMLDivElement | null>(null)

    const onDragStart = (e: React.DragEvent) => {
        e.dataTransfer.setData("text/plain", item.id)
        e.dataTransfer.effectAllowed = "move"
    }

    const onDrop = (e: React.DragEvent) => {
        e.preventDefault()
        const draggedId = e.dataTransfer.getData("text/plain")
        if (!draggedId) return
        if (draggedId === item.id) return

        const fromIndex = items.findIndex((i) => i.id === draggedId)
        const toIndex = items.findIndex((i) => i.id === item.id)
        if (fromIndex === -1 || toIndex === -1) return
        const copy = [...items]
        const [moved] = copy.splice(fromIndex, 1)
        copy.splice(toIndex, 0, moved)
        setItems(copy)
    }

    return (
        <div
            draggable
            onDragStart={onDragStart}
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            ref={ref}
            className="relative border rounded overflow-hidden bg-card"
        >
            <img
                src={item.url}
                alt={item.name ?? "image"}
                className="object-cover w-full h-32 cursor-pointer"
                onClick={() => openPreview(item)}
            />
            <div className="absolute top-2 right-2 flex gap-1">
                <Button
                    size="icon"
                    variant="outline"
                    className="text-muted-foreground"
                    onClick={() => remove(item.id)} aria-label="Remove"
                >
                    <Trash size={14} />
                </Button>
            </div>
            {item?.uploading && <div className="absolute left-0 right-0 bottom-0 h-1 bg-blue-400" />}
        </div>
    )
}

export const GalleryPreview = () => {
    const { previewItem, closePreview } = useGallery()
    if (!previewItem) return null
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="bg-background rounded shadow-lg max-w-[90vw] max-h-[90vh] overflow-auto p-3">
                <div className="flex gap-2 items-center mb-2">
                    <h3 className="text-lg font-semibold">{previewItem.name}</h3>
                    <div className="ml-auto">
                        <Button variant="ghost" onClick={closePreview}>Close</Button>
                    </div>
                </div>
                <img src={previewItem.url} className="max-w-[80vw] max-h-[70vh] object-contain" alt={previewItem.name} />
            </div>
        </div>
    )
}