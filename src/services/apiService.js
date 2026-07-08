const API_BASE = import.meta.env.VITE_API_BASE_URL || ''
const SESSION_KEY = 'focus8SessionId'

const getSessionId = () => localStorage.getItem(SESSION_KEY)
const setSessionId = (id) => localStorage.setItem(SESSION_KEY, id)

const getHeaders = (token) => {
  const t = token || getSessionId()
  return {
    'Content-Type': 'application/json',
    ...(t ? { fSessionId: t } : {})
  }
}

export const login = async () => {
  const response = await fetch(`${API_BASE}/focus8API/Login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      data: [
        {
          CompanyCode: '0B0',
          Password: 'su',
          UserName: 'su'
        }
      ]
    })
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Login failed (${response.status}): ${errorText || 'No response body'}`)
  }

  const result = await response.json()
  const sessionId = result?.data?.[0]?.fSessionId
  if (sessionId) {
    setSessionId(sessionId)
  }
  return sessionId
}

export const fetchAccounts = async (token) => {
  const response = await fetch(`${API_BASE}/focus8API/List/Masters/Core__Account`, {
    headers: getHeaders(token)
  })
  if (!response.ok) throw new Error('Failed to fetch accounts')
  
  const result = await response.json()
  return Array.isArray(result) ? result : Array.isArray(result?.data) ? result.data : []
}

export const fetchProducts = async (token) => {
  const response = await fetch(`${API_BASE}/focus8API/List/Masters/Core__Product`, {
    headers: getHeaders(token)
  })
  if (!response.ok) throw new Error('Failed to fetch products')

  const result = await response.json()
  return Array.isArray(result) ? result : Array.isArray(result?.data) ? result.data : []
}

export const createSalesInvoice = async (payload) => {
  const response = await fetch(`${API_BASE}/focus8API/Transactions/Sales Invoices`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(payload)
  })
  if (!response.ok) throw new Error('Failed to create sales invoice')
  return response.json()
}

export default {
  login,
  fetchAccounts,
  fetchProducts,
  createSalesInvoice,
  getSessionId
}
