import { useApi } from '../hooks/useApi'

export const useData = (key, initialValue) => {
  const result = useApi(key, initialValue)
  return [result.data, result.setData, result.loading, result]
}

export const normalizeArabic = (text) => {
  if (!text) return ''
  return text.replace(/[أإآا]/g, 'ا')
             .replace(/ة/g, 'ه')
             .replace(/ي/g, 'ى')
}
