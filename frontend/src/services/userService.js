import api from './api';

export const userService = {
  async getProfile() {
    const { data } = await api.get('/api/user/profile');
    return data;
  },
  async updateProfile(payload) {
    const { data } = await api.put('/api/user/profile', payload);
    return data;
  },
  async updateGoals(payload) {
    const { data } = await api.put('/api/user/goals', payload);
    return data;
  },
  async getHealth() {
    const { data } = await api.get('/api/health');
    return data;
  },
};
