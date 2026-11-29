const MAX_FILE_SIZE = 10 * 1024 * 1024

export async function optimizeImage(file, maxWidth = 1600) {
  if (!file.type.startsWith('image/')) {
    throw new Error(`${file.name} is not an image file.`)
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`${file.name} is larger than 10 MB. Choose a smaller image.`)
  }

  let bitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error(`${file.name} could not be opened as an image.`)
  }

  const scale = Math.min(1, maxWidth / bitmap.width)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const context = canvas.getContext('2d')

  if (!context) {
    bitmap.close()
    throw new Error('Image processing is unavailable in this browser.')
  }

  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  const webp = canvas.toDataURL('image/webp', 0.82)
  return webp.startsWith('data:image/webp')
    ? webp
    : canvas.toDataURL('image/jpeg', 0.84)
}
