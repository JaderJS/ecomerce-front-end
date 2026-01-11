import React, {
    createContext,
    forwardRef,
    ReactNode,
    useContext,
    useEffect,
    useId,
    useState,
} from "react"
import { Popover, PopoverTrigger, PopoverContent } from "./popover"
import { Button } from "./button"
import { Check, ChevronDown, Plus } from "lucide-react"
import {
    Command,
    CommandEmpty,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
} from "./command"

/* ============================================================================
 * Types
 * ============================================================================
 */

export type BaseOption = {
    id: string
    label: string
    color?: string
}

type CustomSelectContextProps = {
    open: boolean
    setOpen: (value: boolean) => void

    search: string
    setSearch: (value: string) => void

    options: BaseOption[]
    internalOptions: BaseOption[]
    filteredOptions: BaseOption[]

    value?: BaseOption

    onValueChange: (opt: BaseOption) => void

    onCreate?: (opt: BaseOption) => void
    addInternalOption: (opt: BaseOption) => void
    loading: boolean,
    setLoading: React.Dispatch<React.SetStateAction<boolean>>
}

/* ============================================================================
 * Context
 * ============================================================================
 */

const CustomSelectContext = createContext<CustomSelectContextProps | null>(null)

export const useCustomSelect = () => {
    const ctx = useContext(CustomSelectContext)
    if (!ctx) {
        throw new Error("useCustomSelect must be used within CustomSelect")
    }
    return ctx
}

/* ============================================================================
 * Root
 * ============================================================================
 */

export const CustomSelect = <T extends BaseOption>({
    children,
    options,
    value,
    onValueChange,
    onCreate,
}: {
    children: ReactNode
    options: T[]
    value?: string
    onValueChange: (value: string) => void
    onCreate?: (value: T) => Promise<BaseOption | void> | void
}) => {
    const [open, setOpen] = useState(false)
    const [search, setSearch] = useState("")
    const [loading, setLoading] = useState(false)
    const [internalOptions, setInternalOptions] = useState<BaseOption[]>(options)
    const [filteredOptions, setFilteredOptions] = useState<BaseOption[]>(options)

    /* ------------------------------------------------------------------------ */
    /* Sync externo → interno                                                    */
    /* ------------------------------------------------------------------------ */

    useEffect(() => {
        setInternalOptions(options)
    }, [options])

    /* ------------------------------------------------------------------------ */
    /* Filtro (search é totalmente interno)                                      */
    /* ------------------------------------------------------------------------ */

    useEffect(() => {
        const q = search.trim().toLowerCase()

        if (!q) {
            setFilteredOptions(internalOptions)
            return
        }

        setFilteredOptions(
            internalOptions.filter(opt =>
                opt.label.toLowerCase().includes(q)
            )
        )
    }, [search, internalOptions])

    /* ------------------------------------------------------------------------ */
    /* Selected                                                                  */
    /* ------------------------------------------------------------------------ */

    const selected =
        internalOptions.find(opt => opt.id === value) ??
        options.find(opt => opt.id === value)

    /* ------------------------------------------------------------------------ */
    /* Helpers                                                                   */
    /* ------------------------------------------------------------------------ */

    const addInternalOption = (opt: BaseOption) => {
        setInternalOptions(prev => {
            if (prev.some(p => p.id === opt.id)) return prev
            return [...prev, opt]
        })
    }

    return (
        <CustomSelectContext.Provider
            value={{
                open,
                setOpen,

                search,
                setSearch,

                options,
                internalOptions,
                filteredOptions,
                value: selected,
                onValueChange: (opt) => onValueChange(opt.id),

                onCreate: onCreate as ((value: BaseOption) => void) | undefined,
                addInternalOption,
                loading: loading,
                setLoading: setLoading
            }}
        >
            <Popover
                open={open}
                onOpenChange={(o) => {
                    setOpen(o)
                    if (!o) setSearch("")
                }}
            >
                {children}
            </Popover>
        </CustomSelectContext.Provider>
    )
}

/* ============================================================================
 * Trigger
 * ============================================================================
 */

export const CustomSelectTrigger = forwardRef<
    HTMLDivElement,
    { children?: ReactNode }
>(({ children }, ref) => {
    if (React.isValidElement(children)) {
        return (
            <PopoverTrigger asChild>
                {React.cloneElement(children as any, { ref })}
            </PopoverTrigger>
        )
    }

    return (
        <PopoverTrigger asChild>
            <div ref={ref} className="w-full inline-block">
                <Button variant="outline" role="combobox" className="w-full justify-between">
                    <span className="truncate">Selecione</span>
                    <ChevronDown size={16} />
                </Button>
            </div>
        </PopoverTrigger>
    )
})
CustomSelectTrigger.displayName = "CustomSelectTrigger"

/* ============================================================================
 * Content
 * ============================================================================
 */

export const CustomSelectContent = ({ children }: { children: ReactNode }) => {
    return (
        <PopoverContent
            align="start"
            sideOffset={4}
            className="p-0 w-auto min-w-[var(--radix-popover-trigger-width)]"
        >
            <Command shouldFilter={false} className="w-full">
                {children}
            </Command>
        </PopoverContent>
    )
}

/* ============================================================================
 * Search
 * ============================================================================
 */

export const CustomSelectSearch = ({ placeholder }: { placeholder?: string }) => {
    const { search, setSearch } = useCustomSelect()
    return (
        <CommandInput
            placeholder={placeholder ?? "Buscar..."}
            value={search}
            onValueChange={setSearch}
        />
    )
}

/* ============================================================================
 * List
 * ============================================================================
 */

export const CustomSelectList = () => {
    const { filteredOptions } = useCustomSelect()

    return (
        <CommandList>
            {filteredOptions.length === 0 ? (
                <CommandEmpty>Nenhuma opção encontrada.</CommandEmpty>
            ) : (
                filteredOptions.map(opt => (
                    <CustomSelectItem key={opt.id} option={opt} />
                ))
            )}
            <CustomSelectCreate />
        </CommandList>
    )
}

/* ============================================================================
 * Item
 * ============================================================================
 */

export const CustomSelectItem = ({ option }: { option: BaseOption }) => {
    const { onValueChange, value, setOpen, setSearch } = useCustomSelect()

    return (
        <CommandItem
            value={option.id}
            onSelect={() => {
                onValueChange(option)
                setSearch("")
                setOpen(false)
            }}
        >
            {option.label}
            {value?.id === option.id && <Check className="ml-auto" size={16} />}
        </CommandItem>
    )
}

/* ============================================================================
 * Create
 * ============================================================================
 */

export const CustomSelectCreate = () => {
    const {
        search,
        setSearch,
        filteredOptions,
        onCreate,
        onValueChange,
        addInternalOption,
        setOpen,
        loading,
        setLoading,
    } = useCustomSelect()

    const q = search.trim()
    const exists = filteredOptions.some(
        opt => opt.label.toLowerCase() === q.toLowerCase()
    )
    const id = useId()

    if (!q || exists) return null


    return (
        <>
            <CommandSeparator />
            <CommandItem
                disabled={loading}
                onSelect={async () => {
                    if (loading) return

                    try {
                        const draft = { id, label: q }

                        if (!onCreate) {
                            addInternalOption(draft)
                            onValueChange(draft)
                            setOpen(false)
                            setSearch("")
                            return
                        }

                        setLoading(true)

                        const result = await onCreate(draft)

                        const finalItem = result ?? draft

                        addInternalOption(finalItem)
                        onValueChange(finalItem)
                        setOpen(false)
                        setSearch("")
                    } catch (err) {
                        // opcional: toast / feedback de erro
                        console.error("Create failed", err)
                    } finally {
                        setLoading(false)
                    }
                }}
            >
                {loading ? (
                    <span className="opacity-70">Criando…</span>
                ) : (
                    <>
                        <Plus size={16} className="mr-2" />
                        Criar "{q}"
                    </>
                )}
            </CommandItem>
        </>
    )
}
