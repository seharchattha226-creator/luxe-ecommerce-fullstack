import { create } from 'zustand'

import { persist } from 'zustand/middleware'

import { authApi, cartApi, setApiToken } from '../services/api'



/** Global app state — cart, wishlist, auth, theme, recently viewed */

export const useStore = create(

  persist(

    (set, get) => ({

      isHydrated: false,

      setHydrated: (val) => set({ isHydrated: val }),

      // Theme

      theme: 'light',

      toggleTheme: () => {

        const next = get().theme === 'light' ? 'dark' : 'light'

        document.documentElement.classList.toggle('dark', next === 'dark')

        set({ theme: next })

      },

      initTheme: () => {

        const theme = get().theme

        document.documentElement.classList.toggle('dark', theme === 'dark')

      },



      // Auth — synced with backend JWT

      user: null,

      token: null,

      setAuth: ({ user, token }) => {
        setApiToken(token)
        set({ user, token })
      },

      logout: () => {
        setApiToken(null)
        set({ user: null, token: null })
      },

      updateProfile: (updates) =>

        set((state) => ({

          user: state.user ? { ...state.user, ...updates } : null,

        })),



      /** Load cart from MongoDB when user is logged in */

      syncCartFromServer: async () => {

        const { token } = get()

        if (!token) return

        try {

          const data = await cartApi.get()

          set({ cart: data.cart?.items || [] })

        } catch {

          // Keep local cart if API unavailable

        }

      },



      // Cart — local state; syncs to API when authenticated

      cart: [],

      addToCart: async (product, options = {}) => {

        const { quantity = 1, color, size } = options

        const cartKey = `${product.id}-${color || 'default'}-${size || 'default'}`

        const { token } = get()



        set((state) => {

          const existing = state.cart.find((item) => item.cartKey === cartKey)

          if (existing) {

            return {

              cart: state.cart.map((item) =>

                item.cartKey === cartKey

                  ? { ...item, quantity: item.quantity + quantity }

                  : item

              ),

            }

          }

          return {

            cart: [

              ...state.cart,

              {

                cartKey,

                productId: product.id,

                name: product.name,

                price: product.price,

                image: product.images[0],

                quantity,

                color,

                size,

              },

            ],

          }

        })



        if (token) {

          try {

            await cartApi.add({

              productId: product.id,

              quantity,

              color,

              size,

            })

            await get().syncCartFromServer()

          } catch {

            /* local cart still works offline */

          }

        }

      },

      removeFromCart: async (cartKey) => {

        const item = get().cart.find((i) => i.cartKey === cartKey)

        set((state) => ({

          cart: state.cart.filter((i) => i.cartKey !== cartKey),

        }))

        if (get().token && item?._id) {

          try {

            await cartApi.remove(item._id)

          } catch {

            /* ignore */

          }

        }

      },

      updateQuantity: async (cartKey, quantity) => {

        const item = get().cart.find((i) => i.cartKey === cartKey)

        set((state) => ({

          cart:

            quantity < 1

              ? state.cart.filter((i) => i.cartKey !== cartKey)

              : state.cart.map((i) =>

                  i.cartKey === cartKey ? { ...i, quantity } : i

                ),

        }))

        if (get().token && item?._id) {

          try {

            if (quantity < 1) await cartApi.remove(item._id)

            else await cartApi.update(item._id, { quantity })

          } catch {

            /* ignore */

          }

        }

      },

      clearCart: async () => {

        set({ cart: [] })

        if (get().token) {

          try {

            await cartApi.clear()

          } catch {

            /* ignore */

          }

        }

      },

      setCart: (cart) => set({ cart }),

      cartTotal: () =>

        get().cart.reduce((sum, item) => sum + item.price * item.quantity, 0),

      cartCount: () =>

        get().cart.reduce((sum, item) => sum + item.quantity, 0),



      // Wishlist (client-side)

      wishlist: [],

      toggleWishlist: (productId) =>

        set((state) => ({

          wishlist: state.wishlist.includes(productId)

            ? state.wishlist.filter((id) => id !== productId)

            : [...state.wishlist, productId],

        })),

      isInWishlist: (productId) => get().wishlist.includes(productId),



      // Recently viewed

      recentlyViewed: [],

      addRecentlyViewed: (productId) =>

        set((state) => {

          const filtered = state.recentlyViewed.filter((id) => id !== productId)

          return {

            recentlyViewed: [productId, ...filtered].slice(0, 8),

          }

        }),



      // Quick view modal

      quickViewProduct: null,

      setQuickViewProduct: (product) => set({ quickViewProduct: product }),

    }),

    {
      name: 'luxe-store',
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHydrated(true)
          if (state.token) setApiToken(state.token)
        }
      },
      partialize: (state) => ({

        theme: state.theme,

        cart: state.cart,

        wishlist: state.wishlist,

        recentlyViewed: state.recentlyViewed,

        user: state.user,

        token: state.token,

      }),

    }

  )

)

