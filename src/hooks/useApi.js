import { useState, useEffect, useCallback } from 'react'
import { getToken } from '../lib/session'

const BASE_URL = '/api'
// const BASE_URL = 'https://mayorca-api.vercel.app/api'

export function useApi(endpoint, initialValue = null) {
  const [data, setData] = useState(initialValue)
  const [loading, setLoading] = useState(true)

  const headers = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getToken()}`,
  })

  const fetchData = useCallback(async () => {
    const token = getToken()
    if (!token) { setLoading(false); return }
    try {
      const res = await fetch(`${BASE_URL}/${endpoint}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) { setLoading(false); return }
      const json = await res.json()
      setData(json.data ?? (Array.isArray(initialValue) ? [] : initialValue))
    } catch {
      setData(initialValue)
    } finally {
      setLoading(false)
    }
  }, [endpoint])

  useEffect(() => { fetchData() }, [fetchData])

  const create = useCallback(async (body) => {
    try {
      const res = await fetch(`${BASE_URL}/${endpoint}`, {
        method: 'POST', headers: headers(), body: JSON.stringify(body),
      })
      if (!res.ok) {
        try { const err = await res.json(); return { success: false, error: err.error || { message: 'Request failed' } } }
        catch { return { success: false, error: { message: 'Request failed' } } }
      }
      const json = await res.json()
      if (json.success) setData(prev => Array.isArray(prev) ? [...prev, json.data] : json.data)
      return json
    } catch { return { success: false, error: { message: 'Network error' } } }
  }, [endpoint])

  const update = useCallback(async (id, body) => {
    try {
      const res = await fetch(`${BASE_URL}/${endpoint}/${id}`, {
        method: 'PUT', headers: headers(), body: JSON.stringify(body),
      })
      if (!res.ok) return { success: false, error: { message: 'Request failed' } }
      const json = await res.json()
      if (json.success) {
        setData(prev => Array.isArray(prev)
          ? prev.map(item => (item._id || item.id) === id ? json.data : item)
          : json.data)
      }
      return json
    } catch { return { success: false, error: { message: 'Network error' } } }
  }, [endpoint])

  const remove = useCallback(async (id) => {
    try {
      const res = await fetch(`${BASE_URL}/${endpoint}/${id}`, {
        method: 'DELETE', headers: { Authorization: `Bearer ${getToken()}` },
      })
      if (!res.ok) return { success: false, error: { message: 'Request failed' } }
      const json = await res.json()
      if (json.success) {
        setData(prev => Array.isArray(prev) ? prev.filter(item => (item._id || item.id) !== id) : initialValue)
      }
      return json
    } catch { return { success: false, error: { message: 'Network error' } } }
  }, [endpoint])

  return { data, setData, loading, fetchData, create, update, remove }
}
