import { optimizeImage } from './imageUpload'
import { supabase } from './supabase'

function getClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add the project URL and publishable key to .env.local.')
  }
  return supabase
}

function throwOnError(error) {
  if (error) throw error
}

function createUploadId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

const toProduct = (row, categoryById) => {
  const category = categoryById.get(row.category_id)
  if (!category) {
    throw new Error(`Product "${row.name}" references a category that does not exist.`)
  }

  return {
    id: row.id,
    name: row.name,
    price: Number(row.price),
    oldPrice: row.old_price == null ? null : Number(row.old_price),
    rating: Number(row.rating),
    reviews: row.reviews,
    tag: row.tag,
    category,
    image: row.image_url,
    images: Array.isArray(row.image_urls) && row.image_urls.length ? row.image_urls : [row.image_url],
    description: row.description ?? '',
    colors: Array.isArray(row.colors) ? row.colors : [],
  }
}

export async function fetchCatalog() {
  const client = getClient()
  const [categoriesResult, productsResult, heroImagesResult, settingsResult] = await Promise.all([
    client.from('categories').select('id,name,image_url,discount_percent').order('sort_order').order('name'),
    client.from('products')
      .select('id,name,price,old_price,rating,reviews,tag,category_id,image_url,image_urls,description,colors')
      .order('created_at', { ascending: false }),
    client.from('hero_images').select('id,name,image_url').order('sort_order'),
    client.from('store_settings').select('slideshow_enabled').eq('id', 1).maybeSingle(),
  ])

  throwOnError(categoriesResult.error)
  throwOnError(productsResult.error)
  throwOnError(heroImagesResult.error)
  throwOnError(settingsResult.error)

  const categoryById = new Map(categoriesResult.data.map((category) => [category.id, category.name]))
  return {
    categories: categoriesResult.data.map((category) => category.name),
    categoryDiscountPercents: Object.fromEntries(
      categoriesResult.data.map((category) => [category.name, Number(category.discount_percent) || 0]),
    ),
    categoryImages: Object.fromEntries(
      categoriesResult.data
        .filter((category) => category.image_url)
        .map((category) => [category.name, category.image_url]),
    ),
    products: productsResult.data.map((product) => toProduct(product, categoryById)),
    heroImages: heroImagesResult.data.map((image) => ({
      id: image.id,
      name: image.name,
      src: image.image_url,
    })),
    slideshowEnabled: settingsResult.data?.slideshow_enabled ?? false,
  }
}

export async function uploadStoreImage(file, folder) {
  const client = getClient()
  const optimizedImage = await optimizeImage(file, 1600)
  const imageBlob = await (await fetch(optimizedImage)).blob()
  const extension = imageBlob.type === 'image/webp' ? 'webp' : 'jpg'
  const path = `${folder}/${createUploadId()}.${extension}`
  const { error } = await client.storage
    .from('store-assets')
    .upload(path, imageBlob, { contentType: imageBlob.type, upsert: false })

  throwOnError(error)
  return client.storage.from('store-assets').getPublicUrl(path).data.publicUrl
}

export async function addCategory(name, imageUrl, sortOrder) {
  const { data, error } = await getClient()
    .from('categories')
    .insert({ name, image_url: imageUrl || null, sort_order: sortOrder })
    .select('id,name,image_url,discount_percent')
    .single()

  throwOnError(error)
  return data
}

export async function updateCategoryDiscount(name, discountPercent) {
  const { data, error } = await getClient()
    .from('categories')
    .update({ discount_percent: discountPercent })
    .eq('name', name)
    .select('id')
    .single()

  throwOnError(error)
  return data
}

export async function updateCategoryImage(name, imageUrl) {
  const { data, error } = await getClient()
    .from('categories')
    .update({ image_url: imageUrl })
    .eq('name', name)
    .select('id')
    .single()

  throwOnError(error)
  return data
}

export async function removeCategory(name) {
  const { data, error } = await getClient()
    .from('categories')
    .delete()
    .eq('name', name)
    .select('id')
    .single()

  throwOnError(error)
  return data
}

export async function addProduct(product) {
  const client = getClient()
  const { data: category, error: categoryError } = await client
    .from('categories')
    .select('id')
    .eq('name', product.category)
    .single()

  throwOnError(categoryError)

  const { data, error } = await client
    .from('products')
    .insert({
      name: product.name,
      price: product.price,
      old_price: product.oldPrice,
      rating: product.rating,
      reviews: product.reviews,
      tag: product.tag,
      category_id: category.id,
      image_url: product.image,
      image_urls: product.images?.length ? product.images : [product.image],
      description: product.description ?? '',
      colors: product.colors ?? [],
    })
    .select('id,name,price,old_price,rating,reviews,tag,category_id,image_url,image_urls,description,colors')
    .single()

  throwOnError(error)
  const categoryById = new Map([[category.id, product.category]])
  return toProduct(data, categoryById)
}

export async function updateProduct(productId, product) {
  const client = getClient()
  const { data: category, error: categoryError } = await client
    .from('categories')
    .select('id')
    .eq('name', product.category)
    .single()

  throwOnError(categoryError)

  const { data, error } = await client
    .from('products')
    .update({
      name: product.name,
      price: product.price,
      old_price: product.oldPrice,
      rating: product.rating,
      reviews: product.reviews,
      tag: product.tag,
      category_id: category.id,
      image_url: product.image,
      image_urls: product.images?.length ? product.images : [product.image],
      description: product.description ?? '',
      colors: product.colors ?? [],
    })
    .eq('id', productId)
    .select('id,name,price,old_price,rating,reviews,tag,category_id,image_url,image_urls,description,colors')
    .single()

  throwOnError(error)
  return toProduct(data, new Map([[category.id, product.category]]))
}

export async function removeProduct(productId) {
  const { data, error } = await getClient()
    .from('products')
    .delete()
    .eq('id', productId)
    .select('id')
    .single()

  throwOnError(error)
  return data
}

export async function addHeroImages(images, startingOrder) {
  const { data, error } = await getClient()
    .from('hero_images')
    .insert(images.map((image, index) => ({
      name: image.name,
      image_url: image.src,
      sort_order: startingOrder + index,
    })))
    .select('id,name,image_url')

  throwOnError(error)
  return data.map((image) => ({ id: image.id, name: image.name, src: image.image_url }))
}

export async function removeHeroImage(imageId) {
  const { data, error } = await getClient()
    .from('hero_images')
    .delete()
    .eq('id', imageId)
    .select('id')
    .single()

  throwOnError(error)
  return data
}

export async function setSlideshowEnabled(enabled) {
  const { error } = await getClient()
    .from('store_settings')
    .upsert({ id: 1, slideshow_enabled: enabled })

  throwOnError(error)
}

// --- ORDERS ---
export async function createOrderInDb(orderData) {
  const client = getClient();
  
  const { data, error } = await client
    .from('orders')
    .insert([{
      customer_name: orderData.customer.name,
      customer_mobile: orderData.customer.mobile,
      customer_address: orderData.customer.address,
      items: orderData.items,
      total: orderData.total,
      promo: orderData.promo
    }])
    .select()
    .single();

  throwOnError(error);
  return data;
}

export async function fetchOrderById(orderId) {
  const client = getClient();

  if (!orderId) {
    throw new Error('Order ID is missing.');
  }

  const { data, error } = await client
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .maybeSingle();

  if (error) {
    console.error('Supabase fetch order error:', error);
    throw error;
  }

  if (!data) {
    throw new Error(`Order not found: ${orderId}`);
  }

  const items = Array.isArray(data.items)
    ? data.items.filter(item => item && typeof item === 'object')
    : [];

  return {
    id: String(data.id ?? ''),
    createdAt: data.created_at,
    customer: {
      name: data.customer_name ?? '',
      mobile: data.customer_mobile ?? '',
      address: data.customer_address ?? ''
    },
    items: items.map(item => ({
      productId: item.productId ?? item.product_id ?? '',
      name: item.name ?? 'Unknown Product',
      price: Number(item.price ?? 0),
      quantity: Number(item.quantity ?? 0),
      selectedColor: item.selectedColor ?? item.selected_color ?? '',
    })),
    total: Number(data.total ?? 0),
    promo: data.promo ?? null
  };
}