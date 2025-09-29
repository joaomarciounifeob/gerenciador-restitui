import apiService from './api.js';

class DashboardService {
  async getStats() {
    try {
      const response = await apiService.get('/dashboard/stats');
      return response;
    } catch (error) {
      throw new Error(error.message || 'Erro ao carregar estatísticas');
    }
  }
}

export default new DashboardService();