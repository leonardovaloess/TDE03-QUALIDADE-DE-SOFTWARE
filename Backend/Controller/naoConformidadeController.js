const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const naoConformidadeController = {
  // Listar não conformidades com filtros
  async listar(req, res) {
    try {
      const {
        auditoriaId,
        page = 1,
        limit = 10,
        status,
        prioridade,
        responsavel,
        dataInicio,
        dataFim,
      } = req.query;

      console.log("Parâmetros recebidos:", {
        auditoriaId,
        page,
        limit,
        status,
        prioridade,
        responsavel,
        dataInicio,
        dataFim,
      });

      const skip = (parseInt(page) - 1) * parseInt(limit);
      const take = parseInt(limit);

      // Construir filtros
      const where = {};

      if (auditoriaId) {
        where.resposta = {
          auditoriaId: parseInt(auditoriaId),
        };
      }

      if (status && status !== "todos") {
        where.status = status;
      }

      if (prioridade && prioridade !== "todas") {
        where.prioridade = prioridade;
      }

      if (responsavel) {
        where.responsavel = {
          contains: responsavel,
          mode: "insensitive",
        };
      }

      if (dataInicio || dataFim) {
        where.createdAt = {};
        if (dataInicio) {
          where.createdAt.gte = new Date(dataInicio);
        }
        if (dataFim) {
          where.createdAt.lte = new Date(dataFim);
        }
      }

      // Buscar não conformidades do banco de dados
      const [naoConformidades, total] = await Promise.all([
        prisma.naoConformidade.findMany({
          where,
          skip,
          take,
          include: {
            resposta: {
              include: {
                auditoria: {
                  select: {
                    id: true,
                    nome: true,
                    status: true,
                  },
                },
                pergunta: {
                  select: {
                    id: true,
                    texto: true,
                  },
                },
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        }),
        prisma.naoConformidade.count({ where }),
      ]);

      console.log(
        `Encontradas ${naoConformidades.length} NCs para auditoria ${auditoriaId} no banco de dados`
      );

      const totalPages = Math.ceil(total / take);

      res.json({
        data: naoConformidades,
        pagination: {
          page: parseInt(page),
          limit: take,
          total,
          totalPages,
        },
      });
    } catch (error) {
      console.error("Erro ao listar não conformidades:", error);
      res.status(500).json({
        message: "Erro interno do servidor",
        error: error.message,
      });
    }
  },

  // Buscar não conformidade por ID
  async buscarPorId(req, res) {
    try {
      const { id } = req.params;

      const naoConformidade = await prisma.naoConformidade.findUnique({
        where: { id: parseInt(id) },
        include: {
          resposta: {
            include: {
              auditoria: {
                select: {
                  id: true,
                  nome: true,
                  status: true,
                },
              },
              pergunta: {
                select: {
                  id: true,
                  texto: true,
                },
              },
            },
          },
        },
      });

      if (!naoConformidade) {
        return res.status(404).json({
          message: "Não conformidade não encontrada",
        });
      }

      res.json(naoConformidade);
    } catch (error) {
      console.error("Erro ao buscar não conformidade:", error);
      res.status(500).json({
        message: "Erro interno do servidor",
        error: error.message,
      });
    }
  },
};

module.exports = naoConformidadeController;
