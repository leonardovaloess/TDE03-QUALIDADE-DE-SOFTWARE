import api from "../api/config";

export const checklistService = {
  // Buscar todos os checklists
  getAll: async () => {
    try {
      const response = await api.get("/checklists");
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.error || "Erro ao buscar checklists"
      );
    }
  },

  // Criar novo checklist
  create: async (checklistData) => {
    try {
      const response = await api.post("/checklists", checklistData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || "Erro ao criar checklist");
    }
  },

  // Buscar checklist por ID
  getById: async (id) => {
    try {
      const response = await api.get(`/checklists/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.error || "Erro ao buscar checklist"
      );
    }
  },

  // Atualizar checklist
  update: async (id, checklistData) => {
    try {
      const response = await api.put(`/checklists/${id}`, checklistData);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.error || "Erro ao atualizar checklist"
      );
    }
  },

  // Deletar checklist
  delete: async (id) => {
    try {
      await api.delete(`/checklists/${id}`);
      return true;
    } catch (error) {
      throw new Error(
        error.response?.data?.error || "Erro ao deletar checklist"
      );
    }
  },
};
