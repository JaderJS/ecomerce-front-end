import { ReactNode } from "react"
import { horizontalListSortingStrategy, SortableContext, useSortable } from '@dnd-kit/sortable'

import { CSS } from '@dnd-kit/utilities'
import { closestCenter, DndContext, DragEndEvent, PointerSensor, useSensor, useSensors } from "@dnd-kit/core"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type SortableItemProps = {
    id: string
    order: number
    children: ReactNode
    disabled?: boolean
    showHandle?: boolean
}

export const SortableItem = ({ id, children, disabled, showHandle }: SortableItemProps) => {

    const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id, disabled })

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.6 : 1,
    }

    return (
        <Card ref={setNodeRef} style={style} className="relative">
            {showHandle && (
                <div
                    {...attributes}
                    {...listeners}
                    className="absolute top-4 left-4 cursor-grab text-muted-foreground"
                >
                    ⠿
                </div>
            )}

            <div className={showHandle ? 'p-6' : undefined}>
                {children}
            </div>
            <span className="pl-6 text-muted-foreground text-xs">{id}</span>
        </Card>
    )
}

type SortableItemsProps = {
    items: { id: string }[]
}

export const SortableItems = ({ items }: SortableItemsProps) => {

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 5 },
        })
    )

    // const onDragEnd = (event: DragEndEvent) => {

    // }

    return (
        <>
            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
            >
                <SortableContext
                    items={items.map(i => i.id)}
                    strategy={horizontalListSortingStrategy}
                >
                    {items.map((item, index) => (
                        <SortableItem key={item.id} id={item.id} order={index} showHandle>
                            <Card className="p-4">
                                <div className="flex justify-between items-center">
                                    <h4 className="font-medium">
                                        Variant #{index + 1}
                                    </h4>

                                    <Button
                                        type="button"
                                        variant="ghost"
                                    // onClick={() => remove(index)}
                                    >
                                        Remover
                                    </Button>
                                </div>

                                {/* resto do formulário */}
                            </Card>
                        </SortableItem>
                    ))}
                </SortableContext>
            </DndContext>
        </>
    )
}

type SortableRootProps = {
    items: { id: string }[]
    onMove?: (from: number, to: number) => void
    onReorder?: (from: number, to: number) => void
    children: ReactNode
    classname?: string
}

export const SortableRoot = ({ items, onReorder, children, classname, onMove }: SortableRootProps) => {
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 5 },
        })
    )

    const onDragEnd = ({ active, over }: DragEndEvent) => {
        if (!over || active.id === over.id) return

        const from = items.map(i => i.id).indexOf(String(active.id))
        const to = items.map(i => i.id).indexOf(String(over.id))

        if (from !== -1 && to !== -1) {
            onReorder?.(from, to)
            onMove?.(from, to)
        }
    }

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={onDragEnd}
        >
            <SortableContext items={items.map(i => i.id)} strategy={horizontalListSortingStrategy}>
                <article className={cn(classname)}>
                    {children}
                </article>
            </SortableContext>
        </DndContext>
    )
}
