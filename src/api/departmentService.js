import api from './axiosInstance'

const BASE = '/departments'

export const departmentService = {
  getAll:   ()         => api.get(BASE),
  getById:  (id)       => api.get(`${BASE}/${id}`),
  create:   (data)     => api.post(BASE, data),
  update:   (id, data) => api.put(`${BASE}/${id}`, data),
  delete:   (id)       => api.delete(`${BASE}/${id}`),
  search:   (name)     => api.get(`${BASE}/search`, { params: { name } }),
}
