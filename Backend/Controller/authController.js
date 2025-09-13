const authService = require("../Service/authService");

const authController = {
  // Login
  login: async (req, res) => {
    try {
      const { email, senha } = req.body;

      // Validações básicas
      if (!email || !senha) {
        return res.status(400).json({
          error: "Email e senha são obrigatórios",
        });
      }

      // Realizar login
      const resultado = await authService.login(email, senha);

      res.json({
        success: true,
        message: "Login realizado com sucesso",
        data: resultado,
      });
    } catch (error) {
      res.status(401).json({
        error: error.message,
      });
    }
  },

  // Verificar token (rota protegida para testar)
  me: async (req, res) => {
    try {
      // O middleware já validou o token e colocou o usuário em req.user
      res.json({
        success: true,
        data: req.user,
      });
    } catch (error) {
      res.status(500).json({
        error: error.message,
      });
    }
  },

  // Logout (opcional - invalidar token no frontend)
  logout: async (req, res) => {
    try {
      // Com JWT stateless, o logout é feito no frontend removendo o token
      res.json({
        success: true,
        message: "Logout realizado com sucesso",
      });
    } catch (error) {
      res.status(500).json({
        error: error.message,
      });
    }
  },
};

module.exports = authController;
