import api from "../api/config";

export const authService = {
  // Login
  login: async (email, senha) => {
    try {
      const response = await api.post("/auth/login", {
        email,
        senha,
      });

      if (response.data.success) {
        // Armazenar token no localStorage
        localStorage.setItem("authToken", response.data.data.token);
        localStorage.setItem(
          "userData",
          JSON.stringify(response.data.data.usuario)
        );

        return response.data.data;
      }

      throw new Error("Resposta inválida do servidor");
    } catch (error) {
      throw new Error(error.response?.data?.error || "Erro ao fazer login");
    }
  },

  // Logout
  logout: async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      // Ignora erros de logout
    } finally {
      // Remove dados do localStorage
      localStorage.removeItem("authToken");
      localStorage.removeItem("userData");
    }
  },

  // Verificar se está logado
  isAuthenticated: () => {
    const token = localStorage.getItem("authToken");
    return !!token;
  },

  // Obter dados do usuário
  getCurrentUser: () => {
    const userData = localStorage.getItem("userData");
    return userData ? JSON.parse(userData) : null;
  },

  // Obter token
  getToken: () => {
    return localStorage.getItem("authToken");
  },

  // Verificar token no servidor
  validateToken: async () => {
    try {
      const response = await api.get("/auth/me");
      return response.data.success;
    } catch (error) {
      // Token inválido, remover do localStorage
      localStorage.removeItem("authToken");
      localStorage.removeItem("userData");
      return false;
    }
  },
};
