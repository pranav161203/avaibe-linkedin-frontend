import { useEffect, useState } from 'react'
import { ROLE_LABELS, useAuth } from '@/context/auth'

// The profile photo is kept in this browser only; nothing is uploaded
const PHOTO_KEY = 'avaibe.profilePhoto'
const PHOTO_SIZE = 160

function readProfilePhoto(): string | null {
  try {
    return localStorage.getItem(PHOTO_KEY)
  } catch {
    return null
  }
}

/** Crop to a centred square, shrink, and keep in this browser */
export async function saveProfilePhoto(file: File): Promise<void> {
  if (!file.type.startsWith('image/')) throw new Error('Select an image file (JPG, PNG or WebP).')
  if (file.size > 10 * 1024 * 1024) throw new Error('Images must be 10 MB or smaller.')
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = () => reject(new Error('The image could not be read.'))
      i.src = url
    })
    const side = Math.min(img.naturalWidth, img.naturalHeight)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = PHOTO_SIZE
    canvas.getContext('2d')!.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, PHOTO_SIZE, PHOTO_SIZE)
    localStorage.setItem(PHOTO_KEY, canvas.toDataURL('image/jpeg', 0.85))
  } catch (e) {
    if (e instanceof DOMException) throw new Error('The photo could not be saved because browser storage is blocked.')
    throw e
  } finally {
    URL.revokeObjectURL(url)
  }
  window.dispatchEvent(new Event('profile-changed'))
}

export function removeProfilePhoto() {
  try {
    localStorage.removeItem(PHOTO_KEY)
  } catch {
    /* nothing stored */
  }
  window.dispatchEvent(new Event('profile-changed'))
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return parts.length ? (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() : ''
}

/** The signed-in person as the screens show them: name (or email), initials, photo and role label */
export function useMe() {
  const { user } = useAuth()
  const [photo, setPhoto] = useState(readProfilePhoto)
  useEffect(() => {
    const update = () => setPhoto(readProfilePhoto())
    window.addEventListener('profile-changed', update)
    return () => window.removeEventListener('profile-changed', update)
  }, [])
  const name = user?.name || user?.email || ''
  return {
    name,
    initials: initials(name),
    photo,
    email: user?.email ?? null,
    /** "Owner" / "Admin", or null without a company */
    role: user?.role ? ROLE_LABELS[user.role] : null,
  }
}
