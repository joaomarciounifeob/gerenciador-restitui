import apiService from './api.js';

class MemberService {
  async createMember(memberData) {
    try {
      const response = await apiService.post('/members', memberData);
      return response;
    } catch (error) {
      throw new Error(error.message || 'Erro ao cadastrar membro');
    }
  }

  async getMembers(page = 1, limit = 10, search = '') {
    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(search && { search })
      });

      const response = await apiService.get(`/members?${queryParams}`);
      return response;
    } catch (error) {
      throw new Error(error.message || 'Erro ao carregar membros');
    }
  }

  async getMemberById(id) {
    try {
      const response = await apiService.get(`/members/${id}`);
      return response;
    } catch (error) {
      throw new Error(error.message || 'Erro ao carregar membro');
    }
  }

  async updateMember(id, memberData) {
    try {
      const response = await apiService.put(`/members/${id}`, memberData);
      return response;
    } catch (error) {
      throw new Error(error.message || 'Erro ao atualizar membro');
    }
  }

  async deleteMember(id) {
    try {
      const response = await apiService.delete(`/members/${id}`);
      return response;
    } catch (error) {
      throw new Error(error.message || 'Erro ao excluir membro');
    }
  }
}

export default new MemberService();