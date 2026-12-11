import { useEffect, useState } from 'react'

const KEY = 'forme-favorites'

export function useFavorites() {
  const [favorites, setFavorites] = useState([])

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) setFavorites(JSON.parse(raw))
    } catch {}
  }, [])

  const save = (next) => {
    setFavorites(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {}
  }

  const toggle = (item) => {
    setFavorites((current) => {
      const exists = current.find((f) => f.id === item.id && f.type === item.type)
      const next = exists
        ? current.filter((f) => !(f.id === item.id && f.type === item.type))
        : [...current, item]
      try {
        localStorage.setItem(KEY, JSON.stringify(next))
      } catch {}
      return next
    })
  }

  const isFavorite = (id, type) => favorites.some((f) => f.id === id && f.type === type)

  const remove = (id, type) => {
    setFavorites((current) => {
      const next = current.filter((f) => !(f.id === id && f.type === type))
      try {
        localStorage.setItem(KEY, JSON.stringify(next))
      } catch {}
      return next
    })
  }

  const clear = () => save([])

  return { favorites, toggle, isFavorite, remove, clear }
}
