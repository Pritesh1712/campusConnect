import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('cc-cart');
    return saved ? JSON.parse(saved) : [];
  });

  // Current shop in cart (cart can only have items from one shop at a time)
  const [cartShopId, setCartShopId] = useState(() => {
    const saved = localStorage.getItem('cc-cart-shop');
    return saved || null;
  });

  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    localStorage.setItem('cc-cart', JSON.stringify(cartItems));
    localStorage.setItem('cc-cart-shop', cartShopId || '');
  }, [cartItems, cartShopId]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const addToCart = (product, shopId) => {
    // If cart has items from a different shop, warn before clearing
    if (cartShopId && cartShopId !== shopId && cartItems.length > 0) {
      const confirm = window.confirm(
        'Your cart has items from another shop. Adding this will clear your current cart. Continue?'
      );
      if (!confirm) return;
      setCartItems([]);
    }

    setCartShopId(shopId);
    setCartItems((prev) => {
      const existing = prev.find((i) => i._id === product._id);
      if (existing) {
        return prev.map((i) =>
          i._id === product._id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    showToast(`Added ${product.name} to cart`);
  };

  const removeFromCart = (productId) => {
    setCartItems((prev) => prev.filter((i) => i._id !== productId));
    setCartItems((prev) => {
      if (prev.length === 0) setCartShopId(null);
      return prev;
    });
    showToast('Item removed from cart');
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity < 1) {
      removeFromCart(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((i) => (i._id === productId ? { ...i, quantity } : i))
    );
  };

  const clearCart = () => {
    setCartItems([]);
    setCartShopId(null);
  };

  const totalItems = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const totalAmount = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartShopId,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalAmount,
        toastMessage,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
