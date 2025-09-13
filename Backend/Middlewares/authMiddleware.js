const authService = require("../Service/authService");

// Middleware de autenticação
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ error: "Token não fornecido" });
    }

    const token = authHeader.split(" ")[1]; // Formato: "Bearer TOKEN"

    if (!token) {
      return res.status(401).json({ error: "Token malformado" });
    }

    // Verificar token
    const decoded = authService.verifyToken(token);

    // Buscar usuário atual
    const usuario = await authService.getUserById(decoded.id);

    // Adicionar usuário à requisição
    req.user = usuario;

    next();
  } catch (error) {
    res.status(401).json({ error: "Token inválido" });
  }
};

// Middleware opcional (não bloqueia se não tiver token)
const authOptional = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader) {
      const token = authHeader.split(" ")[1];
      if (token) {
        const decoded = authService.verifyToken(token);
        const usuario = await authService.getUserById(decoded.id);
        req.user = usuario;
      }
    }

    next();
  } catch (error) {
    // Se der erro, continua sem usuário
    next();
  }
};

module.exports = { authMiddleware, authOptional };
