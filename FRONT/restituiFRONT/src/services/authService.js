import apiService from './api.js';

class AuthService {
  async login(email, password) {
    try {
      const response = await apiService.post('/auth/login', { email, password });

      if (response.token) {
        localStorage.setItem('authToken', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
      }

      return response;
    } catch (error) {
      throw new Error(error.message || 'Erro ao fazer login');
    }
  }

  async register(userData) {
    try {
      const response = await apiService.post('/auth/register', userData);

      if (response.token) {
        localStorage.setItem('authToken', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
      }

      return response;
    } catch (error) {
      throw new Error(error.message || 'Erro ao criar conta');
    }
  }

  async getProfile() {
    try {
      const response = await apiService.get('/auth/profile');

      if (response.user) {
        localStorage.setItem('user', JSON.stringify(response.user));
      }

      return response;
    } catch (error) {
      throw new Error(error.message || 'Erro ao carregar perfil');
    }
  }

  logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    window.location.href = '/login';
  }

  isAuthenticated() {
    return !!localStorage.getItem('authToken');
  }

  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch (error) {
        console.error('Error parsing user data:', error);
        return null;
      }
    }
    return null;
  }

  getUserRole() {
    const user = this.getCurrentUser();
    return user?.role || 'user';
  }

  isAdmin() {
    return this.getUserRole() === 'admin';
  }
}

export default new AuthService();