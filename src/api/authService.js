import api from './axiosInstance'

export const authService = {

  login: (credentials) =>
    api.post('/auth/login', credentials),

  logout: () =>
    api.post('/auth/logout'),
}