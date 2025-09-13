const prisma = require("../prisma/client");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const authService = {
  // Login do usuário
  login: async (email, senha) => {
    try {
      // Buscar usuário por email
      const usuario = await prisma.usuario.findUnique({
        where: { email },
      });

      if (!usuario) {
        throw new Error("Usuário não encontrado");
      }

      if (!usuario.ativo) {
        throw new Error("Usuário inativo");
      }

      // Verificar senha (por enquanto comparação simples, depois implementar hash)
      const senhaValida = senha === usuario.senha; // TODO: usar bcrypt.compare(senha, usuario.senha)

      if (!senhaValida) {
        throw new Error("Senha incorreta");
      }

      // Gerar token JWT
      const token = jwt.sign(
        {
          id: usuario.id,
          email: usuario.email,
          nome: usuario.nome,
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );

      return {
        token,
        usuario: {
          id: usuario.id,
          nome: usuario.nome,
          email: usuario.email,
        },
      };
    } catch (error) {
      throw error;
    }
  },

  // Verificar token
  verifyToken: (token) => {
    try {
      return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      throw new Error("Token inválido");
    }
  },

  // Buscar usuário por ID (para middleware)
  getUserById: async (id) => {
    try {
      const usuario = await prisma.usuario.findUnique({
        where: { id },
        select: {
          id: true,
          nome: true,
          email: true,
          ativo: true,
        },
      });

      if (!usuario || !usuario.ativo) {
        throw new Error("Usuário não encontrado ou inativo");
      }

      return usuario;
    } catch (error) {
      throw error;
    }
  },

  // Hash da senha (para futuro uso)
  hashPassword: async (senha) => {
    return await bcrypt.hash(senha, 10);
  },
};

module.exports = authService;
