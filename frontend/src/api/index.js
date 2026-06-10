import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000
})

api.interceptors.response.use(
  response => response.data,
  error => {
    console.error('API Error:', error)
    return Promise.reject(error.response?.data || error.message)
  }
)

export const tableApi = {
  list: (params) => api.get('/tables', { params }),
  get: (id) => api.get(`/tables/${id}`),
  updateStatus: (id, status, role) => api.post(`/tables/${id}/status`, { status, role }),
  getOrders: (id) => api.get(`/tables/${id}/orders`)
}

export const menuApi = {
  list: (params) => api.get('/menu', { params }),
  categories: () => api.get('/menu/categories'),
  get: (id) => api.get(`/menu/${id}`)
}

export const orderApi = {
  list: (params) => api.get('/orders', { params }),
  get: (id) => api.get(`/orders/${id}`),
  create: (data) => api.post('/orders', data),
  confirm: (id) => api.post(`/orders/${id}/confirm`),
  cancel: (id, reason) => api.post(`/orders/${id}/cancel`, { reason }),
  updateItemStatus: (id, itemId, status, kitchenStation) => 
    api.post(`/orders/${id}/item-status`, { itemId, status, kitchenStation }),
  checkFrequentAdd: (tableId) => api.get('/orders/check/frequent-add', { params: { tableId } })
}

export const kdsApi = {
  kitchen: (station) => api.get('/kds/kitchen', { params: { station } }),
  bar: () => api.get('/kds/bar'),
  startItem: (itemId) => api.post(`/kds/item/${itemId}/start`),
  doneItem: (itemId) => api.post(`/kds/item/${itemId}/done`),
  serveItem: (itemId) => api.post(`/kds/item/${itemId}/serve`)
}

export const billApi = {
  list: (params) => api.get('/bills', { params }),
  get: (id) => api.get(`/bills/${id}`),
  create: (data) => api.post('/bills', data)
}

export const memberApi = {
  list: (params) => api.get('/members', { params }),
  get: (id) => api.get(`/members/${id}`),
  create: (data) => api.post('/members', data),
  update: (id, data) => api.put(`/members/${id}`, data),
  recharge: (id, amount) => api.post(`/members/${id}/recharge`, { amount })
}

export const authApi = {
  login: (id, password) => api.post('/auth/login', { id, password }),
  employees: (role) => api.get('/auth/employees', { params: { role } })
}

export const statsApi = {
  summary: () => api.get('/stats/summary'),
  reconciliation: () => api.get('/stats/reconciliation'),
  waiterDetail: (id) => api.get(`/stats/waiters/${id}`)
}

export default api
