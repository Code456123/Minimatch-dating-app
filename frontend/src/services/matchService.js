import api from "./api";

export const matchService = {
  getMatches: async () => {
    const response = await api.get("/matches");
    return response.data;
  },

  likeUser: async (userId) => {
    const response = await api.post(`/matches/like/${userId}`);
    return response.data;
  },

  passUser: async (userId) => {
    const response = await api.post(`/matches/pass/${userId}`);
    return response.data;
  }
};
