import api from './api';

export const dashboardService = {
  async getSummary(date) {
    const { data } = await api.get('/api/dashboard/summary', {
      params: date ? { date } : undefined,
    });
    return data;
  },
  async getInsights(days = 30) {
    const { data } = await api.get('/api/dashboard/insights', {
      params: { days },
    });
    return data;
  },
  async getHistoryDaily(date, mealType) {
    const { data } = await api.get('/api/history/daily', {
      params: { ...(date ? { date } : {}), ...(mealType ? { mealType } : {}) },
    });
    return data;
  },
  async getHistoryWeekly(endDate, mealType) {
    const { data } = await api.get('/api/history/weekly', {
      params: { ...(endDate ? { endDate } : {}), ...(mealType ? { mealType } : {}) },
    });
    return data;
  },
  async getHistoryMonthly(endDate, mealType) {
    const { data } = await api.get('/api/history/monthly', {
      params: { ...(endDate ? { endDate } : {}), ...(mealType ? { mealType } : {}) },
    });
    return data;
  },
};
