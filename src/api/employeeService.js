import api from './axiosInstance'

const BASE = '/employees'

export const employeeService = {
  getAll:     (params)          => api.get(BASE, { params }),
  getById:    (id)              => api.get(`${BASE}/${id}`),
  create:     (data)            => api.post(BASE, data),
  update:     (id, data)        => api.put(`${BASE}/${id}`, data),
  delete:     (id)              => api.delete(`${BASE}/${id}`),
  updateStatus:(id, status)     => api.patch(`${BASE}/${id}/status`, { status }),
  search:     (name, page, size)=> api.get(`${BASE}/search`, { params: { name, page, size } }),
  byDepartment:(deptId, page, size) => api.get(`${BASE}/department/${deptId}`, { params: { page, size } }),
  byRole:     (roleId, page, size)  => api.get(`${BASE}/role/${roleId}`, { params: { page, size } }),
  byStatus:   (status, page, size)  => api.get(`${BASE}/status/${status}`, { params: { page, size } }),
}
