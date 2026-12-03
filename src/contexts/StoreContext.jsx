import { useEffect, useRef, useState } from 'react'
import { StoreContext } from './storeContextValue'
import { isEligibleGiftPerfume } from '../lib/perfumeGift'
import { isSupabaseConfigured } from '../lib/supabase'
import {
  addCategory as insertCategory,
  addHeroImages as insertHeroImages,
  addProduct as insertProduct,
  fetchCatalog,
  removeCategory as deleteCategory,
  removeHeroImage as deleteHeroImage,
  removeProduct as deleteProduct,
  setSlideshowEnabled as saveSlideshowEnabled,
  updateCategoryImage as saveCategoryImage,
} from '../lib/catalogRepository'

const STORAGE_KEY = 'tempus-scent-store'

const initialData = {
  heroImages: [
    {
      id: 'hero-default',
      name: 'Luxury background',
      src: 'https://images.unsplash.com/photo-1612817288484-6f916006741a?auto=format&fit=crop&q=80&w=1920&h=1080',
    },
  ],
  slideshowEnabled: false,
  categories: ['Mens', 'Ladies', 'Kids', 'Sports and outdoor', 'Office and school', 'Electronics'],
  categoryImages: {},
  favorites: [],
  cart: [],
  orders: [],
  products: [
    {
      id: 'product-1',
      name: 'Elegant Chronograph Watch',
      description: 'A refined chronograph watch designed for everyday elegance.',
      images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=400&h=400'],
      colors: ['Black', 'Silver'],
      price: 89990,
      oldPrice: null,
      rating: 4.8,
      reviews: 124,
      tag: 'New',
      category: 'Mens',
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=400&h=400',
    },
    {
      id: 'product-2',
      name: 'Diamond Elegance Watch',
      description: 'A graceful timepiece with a polished finish and elegant details.',
      images: ['https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&q=80&w=400&h=400'],
      colors: ['Silver', 'Rose gold'],
      price: 74990,
      oldPrice: 88990,
      rating: 4.9,
      reviews: 98,
      tag: '-15%',
      category: 'Ladies',
      image: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&q=80&w=400&h=400',
    },
    {
      id: 'product-3',
      name: 'Royal Essence Perfume',
      description: 'A sophisticated fragrance for memorable occasions.',
      images: ['https://images.unsplash.com/photo-1585386959984-a4155224a1ad?auto=format&fit=crop&q=80&w=400&h=400'],
      colors: [],
      price: 24990,
      oldPrice: 31990,
      rating: 4.7,
      reviews: 112,
      tag: '-20%',
      category: 'Ladies',
      image: 'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?auto=format&fit=crop&q=80&w=400&h=400',
    },
    {
      id: 'product-4',
      name: 'Bloom Charm Perfume',
      description: 'A fresh, floral fragrance with a charming everyday feel.',
      images: ['https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&q=80&w=400&h=400'],
      colors: [],
      price: 22990,
      oldPrice: 27990,
      rating: 4.8,
      reviews: 76,
      tag: '-18%',
      category: 'Ladies',
      image: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&q=80&w=400&h=400',
    },
  ],
}

function loadStore() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (!saved) return { data: initialData, storageError: null }

    const parsed = JSON.parse(saved)
    return {
      data: {
        heroImages: Array.isArray(parsed.heroImages) && parsed.heroImages.length
          ? parsed.heroImages
          : initialData.heroImages,
        slideshowEnabled: typeof parsed.slideshowEnabled === 'boolean'
          ? parsed.slideshowEnabled
          : initialData.slideshowEnabled,
        categories: Array.isArray(parsed.categories) ? parsed.categories : initialData.categories,
        categoryImages: parsed.categoryImages && typeof parsed.categoryImages === 'object'
          ? parsed.categoryImages
          : initialData.categoryImages,
        favorites: Array.isArray(parsed.favorites) ? parsed.favorites : initialData.favorites,
        cart: Array.isArray(parsed.cart) ? parsed.cart : initialData.cart,
        orders: Array.isArray(parsed.orders) ? parsed.orders : initialData.orders,
        products: Array.isArray(parsed.products) ? parsed.products : initialData.products,
      },
      storageError: null,
    }
  } catch (error) {
    console.error('Could not load saved store data.', error)
    return {
      data: initialData,
      storageError: 'Saved store data could not be loaded. The default store content is being shown.',
    }
  }
}

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function StoreProvider({ children }) {
  const [store, setStore] = useState(loadStore)
  const [catalogLoading, setCatalogLoading] = useState(isSupabaseConfigured)
  const dataRef = useRef(store.data)
  const { data, storageError } = store

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined

    let active = true
    fetchCatalog()
      .then((catalog) => {
        if (!active) return
        const nextData = { ...dataRef.current, ...catalog }
        dataRef.current = nextData
        let nextStorageError = null
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextData))
        } catch (error) {
          console.error('Supabase catalog loaded but could not be cached locally.', error)
          nextStorageError = 'The catalog loaded from Supabase, but could not be cached in this browser.'
        }
        setStore({ data: nextData, storageError: nextStorageError })
      })
      .catch((error) => {
        if (!active) return
        console.error('Could not load catalog from Supabase.', error)
        setStore((current) => ({
          ...current,
          storageError: `The Supabase catalog could not be loaded: ${error.message}`,
        }))
      })
      .finally(() => {
        if (active) setCatalogLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const updateData = (update) => {
    const nextData = update(dataRef.current)

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextData))
    } catch (error) {
      console.error('Could not save store data.', error)
      setStore((current) => ({
        ...current,
        storageError: 'Changes could not be saved in this browser. Try smaller images or free up browser storage.',
      }))
      return false
    }

    dataRef.current = nextData
    setStore({ data: nextData, storageError: null })
    return true
  }

  const updateCatalogData = (update) => {
    const nextData = update(dataRef.current)
    dataRef.current = nextData
    let nextStorageError = null
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextData))
    } catch (error) {
      console.error('Supabase catalog updated but could not be cached locally.', error)
      nextStorageError = 'The catalog was saved to Supabase but could not be cached in this browser.'
    }
    setStore({ data: nextData, storageError: nextStorageError })
  }

  const addHeroImages = async (images) => {
    if (!isSupabaseConfigured) {
      return updateData((current) => ({
        ...current,
        heroImages: [...current.heroImages, ...images.map((image) => ({ ...image, id: createId() }))],
      }))
    }

    const savedImages = await insertHeroImages(images, dataRef.current.heroImages.length)
    updateCatalogData((current) => ({
      ...current,
      heroImages: [...current.heroImages, ...savedImages],
    }))
    return true
  }

  const removeHeroImage = async (imageId) => {
    if (isSupabaseConfigured) await deleteHeroImage(imageId)
    updateCatalogData((current) => ({
      ...current,
      heroImages: current.heroImages.filter((image) => image.id !== imageId),
    }))
  }

  const setSlideshowEnabled = async (enabled) => {
    if (isSupabaseConfigured) await saveSlideshowEnabled(enabled)
    updateCatalogData((current) => ({ ...current, slideshowEnabled: enabled }))
  }

  const addCategory = async (category, image = '') => {
    if (!isSupabaseConfigured) {
      return updateData((current) => ({
        ...current,
        categories: [...current.categories, category],
        categoryImages: image
          ? { ...current.categoryImages, [category]: image }
          : current.categoryImages,
      }))
    }

    const savedCategory = await insertCategory(category, image, dataRef.current.categories.length)
    updateCatalogData((current) => ({
      ...current,
      categories: [...current.categories, category],
      categoryImages: savedCategory.image_url
        ? { ...current.categoryImages, [category]: savedCategory.image_url }
        : current.categoryImages,
    }))
    return true
  }

  const removeCategory = async (category) => {
    if (isSupabaseConfigured) await deleteCategory(category)
    updateCatalogData((current) => {
      const categoryImages = { ...current.categoryImages }
      delete categoryImages[category]
      return {
        ...current,
        categories: current.categories.filter((item) => item !== category),
        categoryImages,
      }
    })
  }

  const updateCategoryImage = async (category, image) => {
    if (isSupabaseConfigured) await saveCategoryImage(category, image)
    updateCatalogData((current) => ({
      ...current,
      categoryImages: { ...current.categoryImages, [category]: image },
    }))
  }

  const addProduct = async (product) => {
    if (!isSupabaseConfigured) {
      return updateData((current) => ({
        ...current,
        products: [{ ...product, id: createId() }, ...current.products],
      }))
    }

    const savedProduct = await insertProduct(product)
    updateCatalogData((current) => ({
      ...current,
      products: [savedProduct, ...current.products],
    }))
    return true
  }

  const removeProduct = async (productId) => {
    if (isSupabaseConfigured) await deleteProduct(productId)
    updateCatalogData((current) => ({
      ...current,
      products: current.products.filter((product) => product.id !== productId),
      favorites: current.favorites.filter((favoriteId) => favoriteId !== productId),
      cart: current.cart.filter((item) => item.productId !== productId),
    }))
  }

  const toggleFavorite = (productId) => {
    updateData((current) => ({
      ...current,
      favorites: current.favorites.includes(productId)
        ? current.favorites.filter((favoriteId) => favoriteId !== productId)
        : [...current.favorites, productId],
    }))
  }

  const addToCart = (productId, selectedColor = '') => {
    updateData((current) => {
      const existingItem = current.cart.find((item) =>
        item.productId === productId && (item.selectedColor ?? '') === selectedColor)
      return {
        ...current,
        cart: existingItem
          ? current.cart.map((item) => item.productId === productId && (item.selectedColor ?? '') === selectedColor
            ? { ...item, quantity: item.quantity + 1 }
            : item)
          : [...current.cart, { productId, selectedColor, quantity: 1 }],
      }
    })
  }

  const updateCartQuantity = (productId, quantity, selectedColor = '') => {
    updateData((current) => ({
      ...current,
      cart: quantity < 1
        ? current.cart.filter((item) =>
          item.productId !== productId || (item.selectedColor ?? '') !== selectedColor)
        : current.cart.map((item) => item.productId === productId
          && (item.selectedColor ?? '') === selectedColor
          ? { ...item, quantity: Math.floor(quantity) }
          : item),
    }))
  }

  const removeFromCart = (productId, selectedColor = '') => {
    updateData((current) => ({
      ...current,
      cart: current.cart.filter((item) =>
        item.productId !== productId || (item.selectedColor ?? '') !== selectedColor),
    }))
  }

  const normalizeMobile = (mobile) => String(mobile ?? '').replace(/\D/g, '')

  const checkPromoEligibility = (mobile) => {
    const cleanNumber = normalizeMobile(mobile)
    if (!cleanNumber) return false

    return !dataRef.current.orders.some(
      (order) => normalizeMobile(order.customer?.mobile) === cleanNumber
    )
  }

  const placeOrder = (customer, promo = null) => {
    const current = dataRef.current
    if (!current.cart.length) return null
    const mobile = normalizeMobile(customer.mobile)
    if (mobile.length < 7 || mobile.length > 15) return null

    const isFirstOrder = !current.orders.some(
      (order) => normalizeMobile(order.customer?.mobile) === mobile
    )
    const giftPerfume = promo?.giftProductId
      ? current.products.find((product) => product.id === promo.giftProductId)
      : null
    if (isFirstOrder !== Boolean(giftPerfume) || (giftPerfume && !isEligibleGiftPerfume(giftPerfume))) {
      return null
    }

    const orderItems = current.cart.map((item) => {
      const product = current.products.find((entry) => entry.id === item.productId)
      if (!product || !Number.isInteger(item.quantity) || item.quantity < 1) return null
      return {
        productId: product.id,
        name: product.name,
        price: Number(product.price),
        quantity: item.quantity,
        selectedColor: item.selectedColor ?? '',
      }
    })

    if (orderItems.some((item) => !item)) return null

    const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const discountAmount = giftPerfume ? subtotal * 0.2 : 0
    const finalTotal = subtotal - discountAmount
    if (giftPerfume) {
      orderItems.push({
        productId: giftPerfume.id,
        name: giftPerfume.name,
        price: 0,
        quantity: 1,
        isGift: true,
      })
    }

    const order = {
      id: createId(),
      createdAt: new Date().toISOString(),
      customer,
      items: orderItems,
      subtotal,
      discountAmount,
      total: finalTotal,
      promo: giftPerfume
        ? {
          giftProductId: giftPerfume.id,
          perfume: giftPerfume.name,
          discountPercent: 20,
          discountAmount,
        }
        : null,
    }

    const saved = updateData((latest) => ({
      ...latest,
      orders: [order, ...latest.orders],
      cart: [],
    }))

    return saved ? order : null
  }

  return (
    <StoreContext.Provider
      value={{
        ...data,
        storageError,
        catalogLoading,
        addHeroImages,
        removeHeroImage,
        setSlideshowEnabled,
        addCategory,
        removeCategory,
        updateCategoryImage,
        addProduct,
        removeProduct,
        toggleFavorite,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        placeOrder,
        checkPromoEligibility,
      }}
    >
      {children}
    </StoreContext.Provider>
  )
}