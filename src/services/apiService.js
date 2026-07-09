const API_BASE = import.meta.env.VITE_API_BASE_URL || ''
const getHeaders = (sessionId) => {
  return {
    'Content-Type': 'application/json',
    ...(sessionId ? { fSessionId: sessionId } : {})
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
  return sessionId
}

export const fetchAccounts = async (sessionId) => {
  const response = await fetch(`${API_BASE}/focus8API/List/Masters/Core__Account`, {
    headers: getHeaders(sessionId)
  })
  if (!response.ok) throw new Error('Failed to fetch accounts')
  
  const result = await response.json()
  //console.log('Fetched Accounts:', result) // Log the entire result for debugging
  return Array.isArray(result) ? result : Array.isArray(result?.data) ? result.data : []
}

export const fetchProducts = async (sessionId) => {
  const response = await fetch(`${API_BASE}/focus8API/List/Masters/Core__Product`, {
    headers: getHeaders(sessionId)
  })
  if (!response.ok) throw new Error('Failed to fetch products')

  const result = await response.json()
  return Array.isArray(result) ? result : Array.isArray(result?.data) ? result.data : []
}

export const createSalesInvoice = async (payload, sessionId) => {
  const response = await fetch(`${API_BASE}/focus8API/Transactions/Sales Invoices`, {
    method: 'POST',
    headers: getHeaders(sessionId),
    body: JSON.stringify(payload)
  })
  if (!response.ok) throw new Error('Failed to create sales invoice')
  return response.json()
}

export default {
  login,
  fetchAccounts,
  fetchProducts,
  createSalesInvoice
}
