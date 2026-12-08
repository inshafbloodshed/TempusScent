import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ImagePlus,
  LayoutDashboard,
  LogOut,
  PackagePlus,
  Pencil,
  Plus,
  Save,
  Settings2,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useStore } from '../lib/useStore'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { uploadStoreImage } from '../lib/catalogRepository'

const navigation = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'hero', label: 'Hero images', icon: ImagePlus },
  { id: 'catalog', label: 'Categories & products', icon: Settings2 },
]

export default function Admin() {
  const {
    heroImages,
    slideshowEnabled,
    categories,
    categoryDiscountPercents,
    categoryImages,
    catalogLoading,
    products,
    storageError,
    addHeroImages,
    removeHeroImage,
    setSlideshowEnabled,
    addCategory,
    removeCategory,
    updateCategoryImage,
    updateCategoryDiscount,
    addProduct,
    updateProduct,
    removeProduct,
  } = useStore()
  const [activeSection, setActiveSection] = useState('overview')
  const [categoryName, setCategoryName] = useState('')
  const [categoryImage, setCategoryImage] = useState('')
  const [categoryImageName, setCategoryImageName] = useState('')
  const [productName, setProductName] = useState('')
  const [productPrice, setProductPrice] = useState('')
  const [productCategory, setProductCategory] = useState(categories[0] ?? '')
  const [productDescription, setProductDescription] = useState('')
  const [productColors, setProductColors] = useState('')
  const [productImages, setProductImages] = useState([])
  const [discountCategory, setDiscountCategory] = useState(categories[0] ?? '')
  const [discountPercent, setDiscountPercent] = useState('')
  const [editingProduct, setEditingProduct] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [adminSession, setAdminSession] = useState(null)
  const [isStoreAdmin, setIsStoreAdmin] = useState(false)
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured)
  const [membershipLoading, setMembershipLoading] = useState(false)
  const [authSubmitting, setAuthSubmitting] = useState(false)
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const activeDiscountCategory = categories.includes(discountCategory)
    ? discountCategory
    : categories[0] ?? ''

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return undefined
    }

    let active = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setAdminSession(session)
      setIsStoreAdmin(false)
      setMembershipLoading(Boolean(session))
      setAuthError('')
    })

    supabase.auth.getSession()
      .then(({ data, error: sessionError }) => {
        if (!active) return
        if (sessionError) setAuthError(sessionError.message)
        setAdminSession(data.session)
        setIsStoreAdmin(false)
        setMembershipLoading(Boolean(data.session))
      })
      .catch((sessionError) => {
        if (active) setAuthError(sessionError instanceof Error ? sessionError.message : 'Could not load the admin session.')
      })
      .finally(() => {
        if (active) setAuthLoading(false)
      })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!adminSession || !supabase) return undefined

    let active = true
    supabase.from('store_admins')
      .select('user_id')
      .eq('user_id', adminSession.user.id)
      .maybeSingle()
      .then(({ data, error: membershipError }) => {
        if (!active) return
        if (membershipError) {
          setAuthError(`Could not verify admin access: ${membershipError.message}`)
          setIsStoreAdmin(false)
          return
        }
        setIsStoreAdmin(Boolean(data))
      })
      .catch((membershipError) => {
        if (!active) return
        setAuthError(membershipError instanceof Error ? membershipError.message : 'Could not verify admin access.')
        setIsStoreAdmin(false)
      })
      .finally(() => {
        if (active) setMembershipLoading(false)
      })

    return () => {
      active = false
    }
  }, [adminSession])

  const handleAdminLogin = async (event) => {
    event.preventDefault()
    if (!supabase) return
    setAuthSubmitting(true)
    setAuthError('')
    try {
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email: authEmail.trim(),
        password: authPassword,
      })
      if (loginError) setAuthError(loginError.message)
    } catch (loginError) {
      setAuthError(loginError instanceof Error ? loginError.message : 'Could not sign in to the admin account.')
    } finally {
      setAuthSubmitting(false)
    }
  }

  const handleAdminSignOut = async () => {
    if (!supabase) return
    setAuthError('')
    try {
      const { error: signOutError } = await supabase.auth.signOut()
      if (signOutError) setAuthError(signOutError.message)
    } catch (signOutError) {
      setAuthError(signOutError instanceof Error ? signOutError.message : 'Could not sign out.')
    }
  }

  const announceError = (reason) => {
    setMessage('')
    setError(reason)
  }

  const handleHeroUpload = async (event) => {
    const input = event.currentTarget
    const files = Array.from(input.files ?? [])
    if (!files.length) return

    setError('')
    setMessage('')
    try {
      const images = await Promise.all(files.map(async (file) => ({
        name: file.name,
        src: await uploadStoreImage(file, 'hero'),
      })))
      await addHeroImages(images)
      setMessage(`${images.length} hero image${images.length === 1 ? '' : 's'} added.`)
    } catch (uploadError) {
      announceError(uploadError instanceof Error ? uploadError.message : 'The hero image could not be added.')
    } finally {
      input.value = ''
    }
  }

  const handleProductImages = async (event) => {
    const input = event.currentTarget
    const files = Array.from(input.files ?? [])
    if (!files.length) return

    setError('')
    setMessage('')
    try {
      const uploadedImages = await Promise.all(files.map(async (file) => ({
        url: await uploadStoreImage(file, 'products'),
        name: file.name,
      })))
      setProductImages((current) => [...current, ...uploadedImages])
    } catch (uploadError) {
      announceError(uploadError instanceof Error ? uploadError.message : 'The product images could not be added.')
    } finally {
      input.value = ''
    }
  }

  const handleEditProductImages = async (event) => {
    const input = event.currentTarget
    const files = Array.from(input.files ?? [])
    if (!files.length) return

    setError('')
    setMessage('')
    try {
      const uploadedImages = await Promise.all(files.map(async (file) => ({
        url: await uploadStoreImage(file, 'products'),
        name: file.name,
      })))
      setEditingProduct((current) => current
        ? { ...current, images: [...current.images, ...uploadedImages.map((image) => image.url)] }
        : current)
    } catch (uploadError) {
      announceError(uploadError instanceof Error ? uploadError.message : 'The product images could not be added.')
    } finally {
      input.value = ''
    }
  }

  const handleCategoryImage = async (event) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    setError('')
    setMessage('')
    try {
      setCategoryImage(await uploadStoreImage(file, 'categories'))
      setCategoryImageName(file.name)
    } catch (uploadError) {
      announceError(uploadError instanceof Error ? uploadError.message : 'The category image could not be added.')
    } finally {
      input.value = ''
    }
  }

  const handleExistingCategoryImage = async (event, category) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    setError('')
    setMessage('')
    try {
      const imageUrl = await uploadStoreImage(file, 'categories')
      await updateCategoryImage(category, imageUrl)
      setMessage(`${category} category image updated.`)
    } catch (uploadError) {
      announceError(uploadError instanceof Error ? uploadError.message : 'The category image could not be updated.')
    } finally {
      input.value = ''
    }
  }

  const handleAddCategory = async (event) => {
    event.preventDefault()
    const name = categoryName.trim()
    if (!name) return announceError('Enter a category name.')
    if (categories.some((category) => category.toLocaleLowerCase() === name.toLocaleLowerCase())) {
      return announceError('That category already exists.')
    }

    setError('')
    setMessage('')
    try {
      await addCategory(name, categoryImage)
      setCategoryName('')
      setCategoryImage('')
      setCategoryImageName('')
      setMessage(`${name} category added.`)
      if (!productCategory) setProductCategory(name)
    } catch (addError) {
      announceError(addError instanceof Error ? addError.message : 'The category could not be added.')
    }
  }

  const handleAddProduct = async (event) => {
    event.preventDefault()
    if (!productName.trim()) return announceError('Enter a product name.')
    if (!productPrice || Number(productPrice) <= 0) return announceError('Enter a price greater than zero.')
    if (!productCategory) return announceError('Add a category before creating a product.')
    if (!productImages.length) return announceError('Choose at least one image for this product.')

    setError('')
    setMessage('')
    try {
      await addProduct({
        name: productName.trim(),
        price: Number(productPrice),
        oldPrice: null,
        rating: 5,
        reviews: 0,
        tag: 'New',
        category: productCategory,
        description: productDescription.trim(),
        image: productImages[0].url,
        images: productImages.map((image) => image.url),
        colors: [...new Set(productColors.split(',').map((color) => color.trim()).filter(Boolean))],
      })
      setProductName('')
      setProductPrice('')
      setProductDescription('')
      setProductColors('')
      setProductImages([])
      setMessage('Product added to the storefront.')
    } catch (addError) {
      announceError(addError instanceof Error ? addError.message : 'The product could not be added.')
    }
  }

  const handleSetCategoryDiscount = async (event) => {
    event.preventDefault()
    const percent = Number(discountPercent || categoryDiscountPercents?.[activeDiscountCategory])
    if (!activeDiscountCategory) return announceError('Choose a category for this discount.')
    if (!Number.isFinite(percent) || percent <= 0 || percent > 100) {
      return announceError('Enter a discount percentage greater than 0 and no more than 100.')
    }

    setError('')
    setMessage('')
    try {
      const saved = await updateCategoryDiscount(activeDiscountCategory, percent)
      if (!saved) throw new Error('The discount could not be saved in this browser. Free up browser storage and try again.')
      setMessage(`${percent}% discount saved for ${activeDiscountCategory}.`)
    } catch (discountError) {
      announceError(discountError instanceof Error ? discountError.message : 'The category discount could not be saved.')
    }
  }

  const handleRemoveCategoryDiscount = async () => {
    if (!activeDiscountCategory) return
    setError('')
    setMessage('')
    try {
      const saved = await updateCategoryDiscount(activeDiscountCategory, 0)
      if (!saved) throw new Error('The discount could not be removed in this browser. Free up browser storage and try again.')
      setDiscountPercent('')
      setMessage(`Discount removed from ${activeDiscountCategory}.`)
    } catch (discountError) {
      announceError(discountError instanceof Error ? discountError.message : 'The category discount could not be removed.')
    }
  }

  const startProductEdit = (product) => {
    setEditingProduct({
      ...product,
      images: Array.isArray(product.images) && product.images.length ? product.images : [product.image],
      colorsText: Array.isArray(product.colors) ? product.colors.join(', ') : '',
    })
    setError('')
    setMessage('')
  }

  const handleUpdateProduct = async (event) => {
    event.preventDefault()
    if (!editingProduct?.name.trim()) return announceError('Enter a product name.')
    if (!Number.isFinite(Number(editingProduct.price)) || Number(editingProduct.price) <= 0) {
      return announceError('Enter a price greater than zero.')
    }
    if (!editingProduct.category) return announceError('Choose a product category.')
    if (!editingProduct.images.length) return announceError('Choose at least one product image.')

    setError('')
    setMessage('')
    try {
      const saved = await updateProduct(editingProduct.id, {
        name: editingProduct.name.trim(),
        price: Number(editingProduct.price),
        oldPrice: editingProduct.oldPrice ? Number(editingProduct.oldPrice) : null,
        rating: editingProduct.rating,
        reviews: editingProduct.reviews,
        tag: editingProduct.tag || null,
        category: editingProduct.category,
        description: (editingProduct.description ?? '').trim(),
        image: editingProduct.images[0],
        images: editingProduct.images,
        colors: [...new Set(editingProduct.colorsText.split(',').map((color) => color.trim()).filter(Boolean))],
      })
      if (!saved) throw new Error('Product changes could not be saved in this browser. Free up browser storage and try again.')
      setEditingProduct(null)
      setMessage('Product updated.')
    } catch (updateError) {
      announceError(updateError instanceof Error ? updateError.message : 'The product could not be updated.')
    }
  }

  const handleRemoveCategory = async (category) => {
    const inUse = products.some((product) => product.category === category)
    if (inUse) {
      announceError(`Move or remove the products in ${category} before deleting this category.`)
      return
    }

    setError('')
    setMessage('')
    try {
      await removeCategory(category)
      if (productCategory === category) setProductCategory(categories.find((item) => item !== category) ?? '')
      if (discountCategory === category) {
        const nextCategory = categories.find((item) => item !== category) ?? ''
        setDiscountCategory(nextCategory)
        setDiscountPercent(categoryDiscountPercents?.[nextCategory] ? String(categoryDiscountPercents[nextCategory]) : '')
      }
      setMessage(`${category} category deleted.`)
    } catch (removeError) {
      announceError(removeError instanceof Error ? removeError.message : 'The category could not be deleted.')
    }
  }

  const handleRemoveHeroImage = async (imageId) => {
    setError('')
    setMessage('')
    try {
      await removeHeroImage(imageId)
      setMessage('Hero image removed.')
    } catch (removeError) {
      announceError(removeError instanceof Error ? removeError.message : 'The hero image could not be removed.')
    }
  }

  const handleRemoveProduct = async (productId) => {
    setError('')
    setMessage('')
    try {
      await removeProduct(productId)
      setMessage('Product removed.')
    } catch (removeError) {
      announceError(removeError instanceof Error ? removeError.message : 'The product could not be removed.')
    }
  }

  const handleSlideshowToggle = async (enabled) => {
    setError('')
    setMessage('')
    try {
      await setSlideshowEnabled(enabled)
    } catch (toggleError) {
      announceError(toggleError instanceof Error ? toggleError.message : 'The slideshow setting could not be saved.')
    }
  }

  const openSection = (section) => {
    setActiveSection(section)
    setMessage('')
    setError('')
  }

  if (!isSupabaseConfigured) {
    return (
      <AdminAccessPage title="Supabase is not configured">
        <p className="text-sm leading-6 text-brand-brown/70">
          Add the project URL and publishable key to <code>.env.local</code>, then restart the app.
        </p>
      </AdminAccessPage>
    )
  }

  if (authLoading || membershipLoading) {
    return (
      <AdminAccessPage title="Verifying admin access">
        <p role="status" className="text-sm text-brand-brown/70">Connecting to Supabase…</p>
      </AdminAccessPage>
    )
  }

  if (!adminSession) {
    return (
      <AdminAccessPage title="Admin sign in">
        <p className="mb-5 text-sm leading-6 text-brand-brown/70">
          Sign in with an account that has been added to the store admins in Supabase.
        </p>
        {storageError && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{storageError}</p>}
        {authError && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{authError}</p>}
        <form onSubmit={handleAdminLogin} className="space-y-4">
          <label className="block text-sm font-medium">
            Email
            <input
              type="email"
              autoComplete="username"
              required
              value={authEmail}
              onChange={(event) => setAuthEmail(event.currentTarget.value)}
              className="mt-1.5 w-full rounded-xl border border-brand-gold/25 bg-white/70 px-4 py-3 outline-none focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15"
            />
          </label>
          <label className="block text-sm font-medium">
            Password
            <input
              type="password"
              autoComplete="current-password"
              required
              value={authPassword}
              onChange={(event) => setAuthPassword(event.currentTarget.value)}
              className="mt-1.5 w-full rounded-xl border border-brand-gold/25 bg-white/70 px-4 py-3 outline-none focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15"
            />
          </label>
          <button type="submit" disabled={authSubmitting} className="btn-gold w-full disabled:opacity-60">
            {authSubmitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </AdminAccessPage>
    )
  }

  if (!isStoreAdmin) {
    return (
      <AdminAccessPage title="Admin access required">
        <p className="text-sm leading-6 text-brand-brown/70">
          This account is signed in but is not registered as a store admin. Add its user ID to <code>public.store_admins</code> in Supabase.
        </p>
        {authError && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{authError}</p>}
        <button type="button" onClick={handleAdminSignOut} className="btn-gold mt-5">Sign out</button>
      </AdminAccessPage>
    )
  }

  if (catalogLoading) {
    return (
      <AdminAccessPage title="Loading store catalog">
        <p role="status" className="text-sm text-brand-brown/70">Fetching the catalog from Supabase…</p>
      </AdminAccessPage>
    )
  }

  return (
    <div className="min-h-screen bg-transparent text-[#3e2723]">
      <header className="sticky top-0 z-40 border-b border-white/60 bg-white/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:gap-3 sm:px-8 sm:py-4">
          <Link to="/" className="flex min-w-0 items-center gap-2 sm:gap-3" aria-label="Back to storefront">
            <img src="/Logo.png" alt="" className="h-9 w-9 shrink-0 rounded-full border border-[#b48645]/50 object-cover sm:h-10 sm:w-10" />
            <span>
              <span className="block font-serif text-sm font-bold tracking-wide sm:text-lg">Tempus Scent</span>
              <span className="block text-[10px] uppercase tracking-[0.22em] text-[#8c642b]">Store admin</span>
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-1.5">
            <Link to="/" className="inline-flex items-center gap-1 rounded-full border border-white/70 bg-white/50 px-2.5 py-2 text-xs font-medium shadow-sm transition hover:border-[#b48645] hover:text-[#8c642b] sm:gap-2 sm:px-4 sm:text-sm">
              <ArrowLeft size={15} /> <span className="sm:hidden">Storefront</span><span className="hidden sm:inline">View storefront</span>
            </Link>
            <button type="button" onClick={handleAdminSignOut} aria-label="Sign out of admin" title="Sign out" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/70 bg-white/50 text-[#6f5c4d] shadow-sm transition hover:border-[#b48645] hover:text-[#8c642b] sm:w-auto sm:gap-2 sm:px-3">
              <LogOut size={15} /> <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid min-w-0 w-full max-w-7xl gap-5 px-4 py-6 sm:gap-8 sm:px-8 sm:py-8 lg:grid-cols-[230px_minmax(0,1fr)] lg:py-12">
        <aside className="min-w-0">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#987b5c]">Manage store</p>
          <nav className="flex w-full max-w-full gap-2 overflow-x-auto lg:flex-col" aria-label="Admin sections">
            {navigation.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => openSection(id)}
                aria-current={activeSection === id ? 'page' : undefined}
                className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                  activeSection === id
                    ? 'bg-[#3e2723] text-white shadow-sm'
                    : 'text-[#6f5c4d] hover:bg-white hover:text-[#3e2723]'
                }`}
              >
                <Icon size={18} /> {label}
              </button>
            ))}
          </nav>
          <div className="glass-panel mt-8 hidden p-4 text-sm leading-6 text-[#806d5d] lg:block">
            Store edits are saved in this browser and appear on the storefront.
          </div>
        </aside>

        <main className="min-w-0">
          <div className="mb-8">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#a17d4d]">Store management</p>
            <h1 className="font-serif text-3xl font-bold sm:text-4xl">
              {activeSection === 'overview' && 'Good day, admin'}
              {activeSection === 'hero' && 'Hero images'}
              {activeSection === 'catalog' && 'Categories & products'}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#806d5d]">
              {activeSection === 'overview' && 'Manage what shoppers see on your storefront.'}
              {activeSection === 'hero' && 'Choose the images shown in the storefront hero section and turn on a slideshow.'}
              {activeSection === 'catalog' && 'Create categories and add products directly into the right category.'}
            </p>
          </div>

          {(storageError || error || message) && (
            <div
              role={error || storageError ? 'alert' : 'status'}
              className={`mb-6 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
                error || storageError
                  ? 'border-red-200 bg-red-50 text-red-800'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800'
              }`}
            >
              {error || storageError ? <X size={18} className="mt-0.5 shrink-0" /> : <Check size={18} className="mt-0.5 shrink-0" />}
              <span>{error || storageError || message}</span>
            </div>
          )}

          {activeSection === 'overview' && (
            <section>
              <div className="grid gap-4 sm:grid-cols-3">
                <StatCard label="Hero images" value={heroImages.length} icon={ImagePlus} />
                <StatCard label="Categories" value={categories.length} icon={Settings2} />
                <StatCard label="Products" value={products.length} icon={PackagePlus} />
              </div>
              <div className="mt-6 grid gap-4 xl:grid-cols-2">
                <button
                  type="button"
                  onClick={() => openSection('hero')}
                  className="glass-panel group min-w-0 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md sm:p-6"
                >
                  <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#f6efe5] text-[#9b733b]"><ImagePlus size={21} /></span>
                  <span className="flex items-center justify-between font-semibold">Manage hero images <ArrowUpRight size={17} className="text-[#9b733b] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
                  <span className="mt-2 block text-sm leading-6 text-[#806d5d]">Upload banners and choose whether they rotate as a slideshow.</span>
                </button>
                <button
                  type="button"
                  onClick={() => openSection('catalog')}
                  className="glass-panel group min-w-0 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md sm:p-6"
                >
                  <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#f6efe5] text-[#9b733b]"><PackagePlus size={21} /></span>
                  <span className="flex items-center justify-between font-semibold">Manage catalog <ArrowUpRight size={17} className="text-[#9b733b] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
                  <span className="mt-2 block text-sm leading-6 text-[#806d5d]">Add categories, then create products and assign them to a category.</span>
                </button>
              </div>
            </section>
          )}

          {activeSection === 'hero' && (
            <section className="space-y-6">
              <div className="glass-panel flex flex-col justify-between gap-5 p-4 sm:flex-row sm:items-center sm:p-6">
                <div>
                  <h2 className="font-serif text-xl font-bold">Hero slideshow</h2>
                  <p className="mt-1 text-sm text-[#806d5d]">Automatically move between images every 5 seconds.</p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-3">
                  <span className="text-sm font-medium">{slideshowEnabled ? 'On' : 'Off'}</span>
                  <input
                    type="checkbox"
                    checked={slideshowEnabled}
                    onChange={(event) => handleSlideshowToggle(event.currentTarget.checked)}
                    className="peer sr-only"
                    aria-label="Enable hero slideshow"
                  />
                  <span className="relative h-6 w-11 rounded-full bg-[#d7cbbd] transition peer-checked:bg-[#9b733b] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#9b733b] after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" />
                </label>
              </div>

              <div className="glass-panel min-w-0 p-4 sm:p-6">
                <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                  <div>
                    <h2 className="font-serif text-xl font-bold">Your hero images <span className="font-sans text-sm font-medium text-[#987b5c]">({heroImages.length})</span></h2>
                    <p className="mt-1 text-sm text-[#806d5d]">Images are optimized and saved in this browser. Maximum original size: 10 MB each.</p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#3e2723] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#5a3b34]">
                    <Upload size={16} /> Upload images
                    <input type="file" accept="image/*" multiple onChange={handleHeroUpload} className="sr-only" />
                  </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {heroImages.map((image, index) => (
                    <article key={image.id} className="glass-panel min-w-0 overflow-hidden rounded-2xl">
                      <div className="relative aspect-[16/9] bg-[#eee5db]">
                        <img src={image.src} alt={image.name} className="h-full w-full object-cover" />
                        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-[#3e2723]">
                          Slide {index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveHeroImage(image.id)}
                          disabled={heroImages.length === 1}
                          aria-label={`Remove ${image.name}`}
                          title={heroImages.length === 1 ? 'Keep at least one hero image' : 'Remove image'}
                          className="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-[#8e4a3e] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <p className="truncate px-3 py-2.5 text-sm text-[#6f5c4d]" title={image.name}>{image.name}</p>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          )}

          {activeSection === 'catalog' && (
            <section className="space-y-6">
              <div className="glass-panel min-w-0 p-4 sm:p-6">
                <div className="mb-5">
                  <h2 className="font-serif text-xl font-bold">Product categories</h2>
                  <p className="mt-1 text-sm text-[#806d5d]">Categories are shown in the storefront filters. Remove products from a category before deleting it.</p>
                </div>
                <form onSubmit={handleAddCategory} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(180px,240px)_auto] sm:items-end">
                  <label className="text-sm font-medium">
                    Category name
                    <input
                      type="text"
                      value={categoryName}
                      onChange={(event) => setCategoryName(event.currentTarget.value)}
                      placeholder="e.g. Watches"
                      aria-label="New category name"
                      className="mt-2 w-full rounded-xl border border-[#e5d9cb] bg-[#fdfbf9] px-4 py-3 text-sm font-normal outline-none transition focus:border-[#b48645] focus:ring-2 focus:ring-[#b48645]/15"
                    />
                  </label>
                  <label className="text-sm font-medium">
                    Category image
                    <span className="mt-2 flex min-h-[50px] cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#d9c8b3] bg-[#fdfbf9] px-3 py-2 text-xs font-normal text-[#806d5d]">
                      {categoryImage ? (
                        <img src={categoryImage} alt="" className="h-8 w-8 rounded-md object-cover" />
                      ) : (
                        <ImagePlus size={17} className="shrink-0 text-[#9b733b]" />
                      )}
                      <span className="truncate">{categoryImageName || 'Choose image'}</span>
                      <input type="file" accept="image/*" onChange={handleCategoryImage} className="sr-only" />
                    </span>
                  </label>
                  <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#3e2723] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#5a3b34]">
                    <Plus size={17} /> Add
                  </button>
                </form>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {categories.map((category) => {
                    const count = products.filter((product) => product.category === category).length
                    return (
                      <li key={category} className="flex min-w-0 items-center gap-2 rounded-2xl border border-white/70 bg-white/45 p-2 pr-2 text-sm shadow-sm backdrop-blur-lg">
                        <label className="relative h-10 w-10 cursor-pointer overflow-hidden rounded-lg bg-[#eee5db]" title={`Change ${category} image`} aria-label={`Upload image for ${category}`}>
                          {categoryImages?.[category] ? (
                            <img src={categoryImages[category]} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <span className="flex h-full items-center justify-center text-[#9b733b]"><ImagePlus size={16} /></span>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(event) => handleExistingCategoryImage(event, category)}
                            className="sr-only"
                            aria-label={`Upload image for ${category}`}
                          />
                        </label>
                        <span className="pl-1">{category}<span className="ml-1.5 text-xs text-[#987b5c]">{count}</span></span>
                        <button
                          type="button"
                          onClick={() => handleRemoveCategory(category)}
                          disabled={count > 0}
                          aria-label={`Delete ${category} category`}
                          title={count > 0 ? 'This category still has products' : 'Delete category'}
                          className="ml-1 rounded-full p-1.5 text-[#8e4a3e] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <X size={14} />
                        </button>
                      </li>
                    )
                  })}
                  {categories.length === 0 && <li className="text-sm text-[#806d5d]">No categories yet. Add one to start listing products.</li>}
                </ul>
                <form onSubmit={handleSetCategoryDiscount} className="mt-6 grid gap-3 border-t border-[#eadfd2] pt-5 sm:grid-cols-[minmax(0,1fr)_minmax(160px,220px)_auto_auto] sm:items-end">
                  <label className="text-sm font-medium">
                    Category discount
                    <select
                      value={activeDiscountCategory}
                      onChange={(event) => {
                        const category = event.currentTarget.value
                        setDiscountCategory(category)
                        setDiscountPercent(categoryDiscountPercents?.[category] ? String(categoryDiscountPercents[category]) : '')
                      }}
                      disabled={categories.length === 0}
                      className="mt-2 w-full rounded-xl border border-[#e5d9cb] bg-[#fdfbf9] px-4 py-3 font-normal outline-none transition focus:border-[#b48645] focus:ring-2 focus:ring-[#b48645]/15 disabled:opacity-50"
                    >
                      {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                    </select>
                  </label>
                  <label className="text-sm font-medium">
                    Discount percentage
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={discountPercent || categoryDiscountPercents?.[activeDiscountCategory] || ''}
                      onChange={(event) => setDiscountPercent(event.currentTarget.value)}
                      placeholder="e.g. 15"
                      disabled={categories.length === 0}
                      className="mt-2 w-full rounded-xl border border-[#e5d9cb] bg-[#fdfbf9] px-4 py-3 font-normal outline-none transition focus:border-[#b48645] focus:ring-2 focus:ring-[#b48645]/15 disabled:opacity-50"
                    />%
                  </label>
                  <button
                    type="submit"
                    disabled={categories.length === 0}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#9b733b] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#805d2e] disabled:opacity-50"
                  >
                    <Save size={16} /> Set discount
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveCategoryDiscount}
                    disabled={!activeDiscountCategory || !Number(categoryDiscountPercents?.[activeDiscountCategory])}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#d9c8b3] px-4 py-3 text-sm font-semibold text-[#805d2e] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <X size={16} /> Remove discount
                  </button>
                </form>
              </div>

              <div className="glass-panel min-w-0 p-4 sm:p-6">
                <div className="mb-5">
                  <h2 className="font-serif text-xl font-bold">Add a product</h2>
                  <p className="mt-1 text-sm text-[#806d5d]">Choose a category to place the product in the matching storefront filter.</p>
                </div>
                <form onSubmit={handleAddProduct} className="grid gap-4 sm:grid-cols-2">
                  <label className="text-sm font-medium">
                    Product name
                    <input
                      type="text"
                      value={productName}
                      onChange={(event) => setProductName(event.currentTarget.value)}
                      placeholder="Product name"
                      className="mt-2 w-full rounded-xl border border-[#e5d9cb] bg-[#fdfbf9] px-4 py-3 font-normal outline-none transition focus:border-[#b48645] focus:ring-2 focus:ring-[#b48645]/15"
                    />
                  </label>
                  <label className="text-sm font-medium">
                    Price (Rs.)
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={productPrice}
                      onChange={(event) => setProductPrice(event.currentTarget.value)}
                      placeholder="e.g. 24990"
                      className="mt-2 w-full rounded-xl border border-[#e5d9cb] bg-[#fdfbf9] px-4 py-3 font-normal outline-none transition focus:border-[#b48645] focus:ring-2 focus:ring-[#b48645]/15"
                    />
                  </label>
                  <label className="text-sm font-medium">
                    Category
                    <select
                      value={productCategory}
                      onChange={(event) => setProductCategory(event.currentTarget.value)}
                      disabled={categories.length === 0}
                      className="mt-2 w-full rounded-xl border border-[#e5d9cb] bg-[#fdfbf9] px-4 py-3 font-normal outline-none transition focus:border-[#b48645] focus:ring-2 focus:ring-[#b48645]/15 disabled:opacity-50"
                    >
                      {categories.length === 0 && <option value="">Add a category first</option>}
                      {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                    </select>
                  </label>
                  <label className="text-sm font-medium">
                    Product images
                    <span className="mt-2 flex min-h-[50px] cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#d9c8b3] bg-[#fdfbf9] px-4 py-3 font-normal text-[#806d5d] transition hover:border-[#b48645]">
                      <ImagePlus size={18} className="shrink-0 text-[#9b733b]" />
                      <span className="truncate">Choose one or more images (up to 10 MB each)</span>
                      <input type="file" accept="image/*" multiple onChange={handleProductImages} className="sr-only" />
                    </span>
                  </label>
                  <label className="text-sm font-medium">
                    Available colors
                    <input
                      type="text"
                      value={productColors}
                      onChange={(event) => setProductColors(event.currentTarget.value)}
                      placeholder="e.g. Black, Silver, Rose gold"
                      className="mt-2 w-full rounded-xl border border-[#e5d9cb] bg-[#fdfbf9] px-4 py-3 font-normal outline-none transition focus:border-[#b48645] focus:ring-2 focus:ring-[#b48645]/15"
                    />
                    <span className="mt-1 block text-xs font-normal text-[#806d5d]">Separate color choices with commas.</span>
                  </label>
                  <label className="text-sm font-medium sm:col-span-2">
                    Product description
                    <textarea
                      value={productDescription}
                      onChange={(event) => setProductDescription(event.currentTarget.value)}
                      rows="3"
                      placeholder="Describe the product"
                      className="mt-2 w-full resize-y rounded-xl border border-[#e5d9cb] bg-[#fdfbf9] px-4 py-3 font-normal outline-none transition focus:border-[#b48645] focus:ring-2 focus:ring-[#b48645]/15"
                    />
                  </label>
                  {productImages.length > 0 && (
                    <div className="flex flex-wrap gap-3 sm:col-span-2">
                      {productImages.map((image, index) => (
                        <div key={`${image.url}-${index}`} className="relative">
                          <img src={image.url} alt={`${image.name} preview`} className="h-16 w-16 rounded-lg border border-[#eadfd2] object-cover" />
                          {index === 0 && <span className="absolute -bottom-2 left-0 rounded bg-[#9b733b] px-1 text-[10px] text-white">Main</span>}
                          <button
                            type="button"
                            onClick={() => setProductImages((current) => current.filter((_, imageIndex) => imageIndex !== index))}
                            aria-label={`Remove ${image.name}`}
                            className="absolute -right-2 -top-2 rounded-full bg-white p-1 text-[#8e4a3e] shadow"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={categories.length === 0}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#9b733b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#805d2e] disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-2 sm:justify-self-start"
                  >
                    <Plus size={17} /> Add product
                  </button>
                </form>
              </div>

              <div className="glass-panel min-w-0 p-4 sm:p-6">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-xl font-bold">Store products</h2>
                    <p className="mt-1 text-sm text-[#806d5d]">{products.length} product{products.length === 1 ? '' : 's'} listed</p>
                  </div>
                </div>
                {products.length === 0 ? (
                  <p className="rounded-xl bg-[#faf8f5] p-6 text-center text-sm text-[#806d5d]">No products yet. Add one using the form above.</p>
                ) : (
                  <ul className="divide-y divide-[#f0e9e1]">
                    {products.map((product) => (
                      <li key={product.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0 sm:gap-4">
                        <img src={product.image} alt="" className="h-14 w-14 shrink-0 rounded-lg bg-[#f4eee7] object-cover" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{product.name}</p>
                          <p className="mt-1 text-xs text-[#806d5d]">
                            {product.category} · Rs. {Number(product.price).toLocaleString('en-LK')}
                            {Number(categoryDiscountPercents?.[product.category]) > 0
                              && ` · ${Number(categoryDiscountPercents[product.category]).toLocaleString('en-LK')}% off`}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => editingProduct?.id === product.id ? setEditingProduct(null) : startProductEdit(product)}
                          aria-label={`Edit ${product.name}`}
                          className="rounded-lg p-2 text-[#805d2e] transition hover:bg-[#f6efe5]"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveProduct(product.id)}
                          aria-label={`Delete ${product.name}`}
                          className="rounded-lg p-2 text-[#8e4a3e] transition hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                        {editingProduct?.id === product.id && (
                          <form onSubmit={handleUpdateProduct} className="grid w-full gap-3 border-t border-[#f0e9e1] pt-4">
                            <div className="grid gap-3 sm:grid-cols-2">
                              <label className="text-sm font-medium">
                                Product name
                                <input
                                  type="text"
                                  value={editingProduct.name}
                                  onChange={(event) => setEditingProduct({ ...editingProduct, name: event.currentTarget.value })}
                                  className="mt-1.5 w-full rounded-xl border border-[#e5d9cb] bg-[#fdfbf9] px-3 py-2.5 font-normal"
                                />
                              </label>
                              <label className="text-sm font-medium">
                                Price (Rs.)
                                <input
                                  type="number"
                                  min="0.01"
                                  step="0.01"
                                  value={editingProduct.price}
                                  onChange={(event) => setEditingProduct({ ...editingProduct, price: event.currentTarget.value })}
                                  className="mt-1.5 w-full rounded-xl border border-[#e5d9cb] bg-[#fdfbf9] px-3 py-2.5 font-normal"
                                />
                              </label>
                              <label className="text-sm font-medium">
                                Category
                                <select
                                  value={editingProduct.category}
                                  onChange={(event) => setEditingProduct({ ...editingProduct, category: event.currentTarget.value })}
                                  className="mt-1.5 w-full rounded-xl border border-[#e5d9cb] bg-[#fdfbf9] px-3 py-2.5 font-normal"
                                >
                                  {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                                </select>
                              </label>
                              <label className="text-sm font-medium">
                                Tag
                                <input
                                  type="text"
                                  value={editingProduct.tag ?? ''}
                                  onChange={(event) => setEditingProduct({ ...editingProduct, tag: event.currentTarget.value })}
                                  placeholder="Optional"
                                  className="mt-1.5 w-full rounded-xl border border-[#e5d9cb] bg-[#fdfbf9] px-3 py-2.5 font-normal"
                                />
                              </label>
                            </div>
                            <label className="text-sm font-medium">
                              Product images
                              <span className="mt-1.5 flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#d9c8b3] bg-[#fdfbf9] px-3 py-2 text-sm font-normal text-[#806d5d]">
                                <ImagePlus size={17} className="text-[#9b733b]" /> Add images
                                <input type="file" accept="image/*" multiple onChange={handleEditProductImages} className="sr-only" />
                              </span>
                            </label>
                            <div className="flex flex-wrap gap-3">
                              {editingProduct.images.map((image, index) => (
                                <div key={`${image}-${index}`} className="relative">
                                  <img src={image} alt={`Product image ${index + 1}`} className="h-16 w-16 rounded-lg border border-[#eadfd2] object-cover" />
                                  {index === 0 && <span className="absolute -bottom-2 left-0 rounded bg-[#9b733b] px-1 text-[10px] text-white">Main</span>}
                                  <button
                                    type="button"
                                    onClick={() => setEditingProduct({
                                      ...editingProduct,
                                      images: editingProduct.images.filter((_, imageIndex) => imageIndex !== index),
                                    })}
                                    aria-label={`Remove product image ${index + 1}`}
                                    className="absolute -right-2 -top-2 rounded-full bg-white p-1 text-[#8e4a3e] shadow"
                                  >
                                    <X size={14} />
                                  </button>
                                </div>
                              ))}
                            </div>
                            <label className="text-sm font-medium">
                              Available colors
                              <input
                                type="text"
                                value={editingProduct.colorsText}
                                onChange={(event) => setEditingProduct({ ...editingProduct, colorsText: event.currentTarget.value })}
                                placeholder="Separate colors with commas"
                                className="mt-1.5 w-full rounded-xl border border-[#e5d9cb] bg-[#fdfbf9] px-3 py-2.5 font-normal"
                              />
                            </label>
                            <label className="text-sm font-medium">
                              Description
                              <textarea
                                value={editingProduct.description ?? ''}
                                onChange={(event) => setEditingProduct({ ...editingProduct, description: event.currentTarget.value })}
                                rows="3"
                                className="mt-1.5 w-full rounded-xl border border-[#e5d9cb] bg-[#fdfbf9] px-3 py-2.5 font-normal"
                              />
                            </label>
                            <div className="flex gap-2">
                              <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#9b733b] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#805d2e]">
                                <Save size={16} /> Save changes
                              </button>
                              <button type="button" onClick={() => setEditingProduct(null)} className="rounded-xl border border-[#d9c8b3] px-4 py-2.5 text-sm font-semibold text-[#805d2e]">
                                Cancel
                              </button>
                            </div>
                          </form>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  )
}

function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="glass-panel min-w-0 p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-[#806d5d]">{label}</span>
        <span className="rounded-xl bg-[#f6efe5] p-2.5 text-[#9b733b]"><Icon size={19} /></span>
      </div>
      <p className="mt-4 font-serif text-3xl font-bold">{value}</p>
    </div>
  )
}

function AdminAccessPage({ title, children }) {
  return (
    <div className="min-h-screen bg-transparent text-brand-brown">
      <header className="border-b border-white/60 bg-white/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-8 sm:py-4">
          <Link to="/" className="flex items-center gap-2 sm:gap-3" aria-label="Back to storefront">
            <img src="/Logo.png" alt="" className="h-9 w-9 rounded-full border border-brand-gold/50 object-cover sm:h-10 sm:w-10" />
            <span>
              <span className="block font-serif text-sm font-bold sm:text-lg">Tempus Scent</span>
              <span className="block text-[10px] uppercase tracking-[0.22em] text-brand-gold-dark">Store admin</span>
            </span>
          </Link>
          <Link to="/" className="inline-flex items-center gap-1 rounded-full border border-white/70 bg-white/50 px-3 py-2 text-xs font-medium shadow-sm transition hover:border-brand-gold hover:text-brand-gold-dark sm:gap-2 sm:px-4 sm:text-sm">
            <ArrowLeft size={15} /> Storefront
          </Link>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-7xl justify-center px-4 py-10 sm:px-6 sm:py-16">
        <section className="glass-panel w-full max-w-md p-5 sm:p-8">
          <h1 className="mb-5 font-serif text-2xl font-bold sm:text-3xl">{title}</h1>
          {children}
        </section>
      </main>
    </div>
  )
}
