import api from "../api/config";

export const auditoriaService = {
  // Buscar todas as auditorias
  getAll: async () => {
    try {
      const response = await api.get("/auditorias");
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.error || "Erro ao buscar auditorias"
      );
    }
  },

  // Criar nova auditoria
  create: async (auditoriaData) => {
    try {
      const response = await api.post("/auditorias", auditoriaData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || "Erro ao criar auditoria");
    }
  },

  // Calcular percentual de aderência
  calcularPercentualAderencia: async (id) => {
    try {
      const response = await api.get(`/auditorias/${id}/percentual-aderencia`);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.error ||
          "Erro ao calcular percentual de aderência"
      );
    }
  },
};
