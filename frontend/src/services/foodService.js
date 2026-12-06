import api from './api';

export const foodService = {
  async analyzeImage(file) {
    const formData = new FormData();
    formData.append('image', file);
    const { data } = await api.post('/api/food/analyze', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async recalculate(items) {
    const { data } = await api.post('/api/food/recalculate', { items });
    return data;
  },
  async saveMeal(payload) {
    const { data } = await api.post('/api/food/save', payload);
    return data;
  },
  async saveManualMeal(payload) {
    const { data } = await api.post('/api/food/manual', payload);
    return data;
  },
  async searchFoods(query) {
    const { data } = await api.get('/api/food/search', { params: { q: query } });
    return data;
  },
  async getHistory() {
    const { data } = await api.get('/api/food/history');
    return data;
  },
  async getById(id) {
    const { data } = await api.get(`/api/food/${id}`);
    return data;
  },
  async deleteMeal(id) {
    const { data } = await api.delete(`/api/food/${id}`);
    return data;
  },
};
