import { createContext, ReactNode, useCallback, useState } from "react";
import { ICart } from "../types";

export const CartContext = createContext<any>(null)

type CartProviderProps = {
    children: ReactNode
    initialCart?: ICart
}

export const cartProvider = ({ children, initialCart }: CartProviderProps) => {

    const [state, setState] = useState<ICart>(initialCart ?? { total: 0, items: [] })

    const addItem = (item: ICart["items"][number]) => {
        setState(prev => {
            const items = [...prev.items, item]
            const next = { ...prev, items }
            totalFn(next)
            return next
        })
    }

    const updateItem = () => { }

    const removeItem = () => { }

    const totalFn = useCallback((cart: ICart) => {
        const total = cart.items.reduce((acc, item) => acc + item.price * item.quantity, 0)
        setState((prev) => prev ? { ...prev, total } : { items: [], total })
    }, [])

    return (
        <CartContext.Provider value={{ cart: state, actions: { addItem, updateItem, removeItem } }}>
            {children}
        </CartContext.Provider>
    )
}