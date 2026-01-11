import { createContext, createRef, forwardRef, ReactNode, RefObject, useContext, useMemo, useRef, useState } from "react"
import { md } from "../lib/markdown"
import DOMPurify from "dompurify"
import { Button } from "@/components/ui/button"
import { Code, Hash, LinkIcon, List } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Input } from "@/components/ui/input"

type MarkdownContext = {
    value: string
    onChange: (value: string) => void
    previewOpen: boolean
    setPreviewOpen: (value: boolean) => void
    rendering: boolean
    renderHtml: () => string
    insertAtSelection: (prefix: string, suffix?: string) => void
    textareaRef: RefObject<HTMLTextAreaElement>
}

const MarkdownContext = createContext<MarkdownContext | null>(null)

export const useMarkdown = () => {
    const ctx = useContext(MarkdownContext)
    if (!ctx) throw new Error("useMarkdown must be used within MarkdownProvider")
    return ctx
}

export const Markdown = ({
    children,
    value,
    onChange,
    textareaRef
}: {
    children: ReactNode
    value: string
    onChange: (value: string) => void
    textareaRef: RefObject<HTMLTextAreaElement>
}) => {
    const [previewOpen, setPreviewOpen] = useState(false)
    const [rendering, setRendering] = useState(false)

    const ref = textareaRef ?? createRef<HTMLTextAreaElement>()

    const renderHtml = () => {
        setRendering(true)
        try {
            const raw = md.render(value || "")
            // sanitize
            return DOMPurify.sanitize(raw)
        } finally {
            setRendering(false)
        }
    }

    const insertAtSelection = (prefix: string, suffix = "") => {
        const el = ref.current
        if (!el) return

        const start = el.selectionStart ?? 0
        const end = el.selectionEnd ?? 0
        const before = value.slice(0, start)
        const selected = value.slice(start, end)
        const after = value.slice(end)

        const newValue = `${before}${prefix}${selected}${suffix}${after}`
        onChange(newValue)

        // move caret after inserted prefix + selected + suffix
        requestAnimationFrame(() => {
            const caret = start + prefix.length + selected.length + suffix.length
            el.focus()
            el.setSelectionRange(caret, caret)
        })
    }


    const ctx = useMemo(
        () => ({
            value,
            onChange,
            previewOpen,
            setPreviewOpen,
            rendering,
            renderHtml,
            insertAtSelection,
            textareaRef: ref,
        }),
        [value, onChange, previewOpen, rendering, ref]
    )

    return <MarkdownContext.Provider value={ctx}>{children}</MarkdownContext.Provider>
}


export const MarkdownTextarea = forwardRef<HTMLTextAreaElement, { placeholder?: string }>(({ placeholder }, ref) => {
    const { value, onChange } = useMarkdown()
    return (
        <textarea
            ref={ref as any}
            value={value}
            placeholder={placeholder ?? "Escreva em markdown..."}
            onChange={(e) => onChange(e.target.value)}
            className="w-full min-h-40 p-2 border rounded resize-vertical"
        />
    )
})
MarkdownTextarea.displayName = "MarkdownTextarea"

export const MarkdownPreview = () => {
    const { renderHtml, previewOpen } = useMarkdown()

    if (!previewOpen) return null

    const html = useMemo(() => renderHtml(), [renderHtml().length])

    return (
        <div className="prose dark:prose-invert max-w-none mt-2" dangerouslySetInnerHTML={{ __html: html }} />
    )
}

export const MarkdownToolbar = () => {
    const { insertAtSelection, setPreviewOpen, previewOpen, textareaRef } = useMarkdown()

    const [linkOpen, setLinkOpen] = useState(false)
    const [link, setLink] = useState("")
    const [headingOpen, setHeadingOpen] = useState(false)

    const insertHeading = (level: number) => {
        const hashes = "#".repeat(level)
        insertAtSelection(`\n${hashes} `, "")
    }

    const insertLink = () => {
        if (!link) return
        insertAtSelection("[", `](${link})`)
        setLink("")
        setLinkOpen(false)
        textareaRef?.current?.focus()
    }

    return (
        <div className="flex items-center gap-1 border-b p-1">
            <Button
                variant="ghost"
                size="sm"
                title="Bold"
                onClick={() => insertAtSelection("**", "**")}
            >
                <strong>B</strong>
            </Button>

            <Button
                variant="ghost"
                size="sm"
                title="Italic"
                onClick={() => insertAtSelection("_", "_")}
            >
                <em>I</em>
            </Button>

            <Button
                variant="ghost"
                size="sm"
                title="Inline code"
                onClick={() => insertAtSelection("`", "`")}
            >
                <Code size={16} />
            </Button>

            <Button
                variant="ghost"
                size="sm"
                title="Bullet list"
                onClick={() => insertAtSelection("\n- ", "")}
            >
                <List size={16} />
            </Button>

            {/* Headings */}
            <Popover open={headingOpen} onOpenChange={setHeadingOpen}>
                <PopoverTrigger asChild>
                    <Button variant="ghost" size="sm" title="Headings">
                        <Hash size={16} />
                    </Button>
                </PopoverTrigger>

                <PopoverContent className="w-28 p-2">
                    <div className="flex flex-col gap-1">
                        <Button variant="outline" size="sm" onClick={() => insertHeading(1)}>
                            H1
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => insertHeading(2)}>
                            H2
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => insertHeading(3)}>
                            H3
                        </Button>
                    </div>
                </PopoverContent>
            </Popover>

            {/* Link */}
            <Popover open={linkOpen} onOpenChange={setLinkOpen}>
                <PopoverTrigger asChild>
                    <Button variant="ghost" size="sm" title="Insert link">
                        <LinkIcon size={16} />
                    </Button>
                </PopoverTrigger>

                <PopoverContent className="w-64 p-3">
                    <div className="flex gap-2">
                        <Input
                            placeholder="https://example.com"
                            value={link}
                            onChange={(e) => setLink(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && insertLink()}
                        />
                        <Button size="sm" onClick={insertLink}>
                            OK
                        </Button>
                    </div>
                </PopoverContent>
            </Popover>

            <div className="ml-auto">
                <Button
                    variant={previewOpen ? "secondary" : "outline"}
                    size="sm"
                    onClick={() => setPreviewOpen(!previewOpen)}
                >
                    Preview
                </Button>
            </div>
        </div>
    )
}

export const MarkdownEditor = ({
    value,
    onChange,
    placeholder,
}: {
    value: string
    onChange: (v: string) => void
    placeholder?: string
}) => {
    const ref = useRef<HTMLTextAreaElement>(null)

    return (
        <Markdown value={value} onChange={onChange} textareaRef={ref as RefObject<HTMLTextAreaElement>}>
            <div className="border rounded-lg p-3">
                <MarkdownToolbar />
                <div className="mt-2">
                    <MarkdownTextarea ref={ref} placeholder={placeholder} />
                </div>
                <MarkdownPreview />
            </div>
        </Markdown>
    )
}