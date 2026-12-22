
import { createContext, useContext, useState } from "react";

// 1. Create the context
const CartContext = createContext(null);    

// 2. Create the Provider component
export function CartProvider({ children }) {

    // Shared cart state
    const [cart, setCart] = useState({
        items: [],
        subtotal: 0
    });

    return (
        <CartContext.Provider value={{ cart, setCart }}>
            {children}
        </CartContext.Provider>
    );
}

// 3. Create a custom hook
export function useCart() {
    return useContext(CartContext);
}
