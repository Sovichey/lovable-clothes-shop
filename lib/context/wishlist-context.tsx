"use client";

import React, { createContext, useContext, useReducer, useEffect } from "react";
import type { Product } from "@/lib/types";

interface WishlistState {
  items: Product[];
}

type WishlistAction =
  | { type: "ADD_ITEM"; payload: Product }
  | { type: "REMOVE_ITEM"; payload: number } // product id
  | { type: "LOAD_WISHLIST"; payload: Product[] };

interface WishlistContextType extends WishlistState {
  addToWishlist: (product: Product) => void;
  removeFromWishlist: (productId: number) => void;
  isWishlisted: (productId: number) => boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(
  undefined
);

function wishlistReducer(
  state: WishlistState,
  action: WishlistAction
): WishlistState {
  switch (action.type) {
    case "ADD_ITEM": {
      if (state.items.find((item) => item.id === action.payload.id))
        return state;
      return { items: [...state.items, action.payload] };
    }
    case "REMOVE_ITEM": {
      return {
        items: state.items.filter((item) => item.id !== action.payload),
      };
    }
    case "LOAD_WISHLIST": {
      return { items: action.payload };
    }
    default:
      return state;
  }
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(wishlistReducer, { items: [] });

  useEffect(() => {
    const saved = localStorage.getItem("wishlist");
    if (saved) {
      try {
        const items = JSON.parse(saved);
        dispatch({ type: "LOAD_WISHLIST", payload: items });
      } catch (e) {
        console.error("Error loading wishlist from localStorage", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("wishlist", JSON.stringify(state.items));
  }, [state.items]);

  const addToWishlist = (product: Product) => {
    dispatch({ type: "ADD_ITEM", payload: product });
  };
  const removeFromWishlist = (productId: number) => {
    dispatch({ type: "REMOVE_ITEM", payload: productId });
  };
  const isWishlisted = (productId: number) => {
    return state.items.some((item) => item.id === productId);
  };

  return (
    <WishlistContext.Provider
      value={{ ...state, addToWishlist, removeFromWishlist, isWishlisted }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context)
    throw new Error("useWishlist must be used within a WishlistProvider");
  return context;
}
