import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthContext";
import api from "../api/axios";

const EMPTY_CART = { items: [], subtotal: 0 };

const CartContext = createContext(null);

export function CartProvider({ children }) {
    const [cart, setCart] = useState(EMPTY_CART);
    const [loading, setLoading] = useState(false);
    const [operationLoading, setOperationLoading] = useState(false);
    const [error, setError] = useState("");
    const operationInProgress = useRef(false);
    const fetchedUser = useRef(null);
    const { user, loading: authLoading } = useAuth();

    const fetchCart = useCallback(async () => {
        if (!user) return;

        setLoading(true);
        setError("");
        try {
            const response = await api.get("cart/");
            setCart(response.data);
        } catch (requestError) {
            setError(requestError.response?.data?.detail || "Could not load your cart.");
            throw requestError;
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        if (authLoading) return;

        if (!user) {
            fetchedUser.current = null;
            setCart(EMPTY_CART);
            setError("");
            setLoading(false);
            return;
        }

        const userKey = user.id ?? user.username ?? user.pk;
        if (fetchedUser.current === userKey) return;
        fetchedUser.current = userKey;
        fetchCart().catch(() => {});
    }, [authLoading, user, fetchCart]);

    const runCartOperation = useCallback(async (request) => {
        if (operationInProgress.current) return null;

        operationInProgress.current = true;
        setOperationLoading(true);
        setError("");
        try {
            const response = await request();
            setCart(response.data.cart ?? response.data);
            return response.data;
        } catch (requestError) {
            setError(
                requestError.response?.data?.error ||
                requestError.response?.data?.detail ||
                "Could not update your cart."
            );
            throw requestError;
        } finally {
            operationInProgress.current = false;
            setOperationLoading(false);
        }
    }, []);

    const addToCart = useCallback(async (productId, quantity = 1) => {
        return runCartOperation(() => api.post("cart/add/", {
            product_id: productId,
            quantity,
        }));
    }, [runCartOperation]);

    const updateQuantity = useCallback(async (cartItemId, quantity) => {
        return runCartOperation(() => api.patch(`cart/items/${cartItemId}/`, { quantity }));
    }, [runCartOperation]);

    const removeFromCart = useCallback(async (cartItemId) => {
        return runCartOperation(() => api.delete(`cart/items/${cartItemId}/`));
    }, [runCartOperation]);

    return (
        <CartContext.Provider value={{
            cart,
            setCart,
            loading,
            operationLoading,
            error,
            fetchCart,
            addToCart,
            updateQuantity,
            removeFromCart,
        }}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error("useCart must be used within a CartProvider");
    }
    return context;
}
