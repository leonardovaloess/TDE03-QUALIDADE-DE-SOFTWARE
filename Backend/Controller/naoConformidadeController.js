const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// Função auxiliar para criar histórico da não conformidade
async function criarHistorico(
  naoConformidadeId,
  usuarioId,
  acao,
  detalhes,
  statusAnterior = null,
  statusNovo = null
) {
  try {
    // Buscar nome do usuário
    const usuario = await prisma.usuario.findUnique({
      where: { id: parseInt(usuarioId) },
      select: { nome: true },
    });

    // Criar entrada no histórico usando o modelo correto
    await prisma.historicoNC.create({
      data: {
        naoConformidadeId: parseInt(naoConformidadeId),
        acao,
        detalhes,
        statusAnterior,
        statusNovo,
        usuario: usuario ? usuario.nome : "Sistema",
        dataAcao: new Date(),
        createdAt: new Date(),
      },
    });
  } catch (error) {
    console.error("Erro ao criar histórico:", error);
    throw error;
  }
}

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

  // Atualizar não conformidade
  async atualizar(req, res) {
    try {
      const { id } = req.params;
      const {
        responsavel,
        prazoResolucao,
        prioridade,
        descricao,
        acaoCorretiva,
        planoAcao,
      } = req.body;
      const usuarioId = req.user.id;

      // Verificar se a não conformidade existe
      const naoConformidadeExistente = await prisma.naoConformidade.findUnique({
        where: { id: parseInt(id) },
      });

      if (!naoConformidadeExistente) {
        return res.status(404).json({
          message: "Não conformidade não encontrada",
        });
      }

      // Atualizar não conformidade
      const naoConformidadeAtualizada = await prisma.naoConformidade.update({
        where: { id: parseInt(id) },
        data: {
          responsavel,
          prazoResolucao: prazoResolucao ? new Date(prazoResolucao) : null,
          prioridade,
          descricao,
          acaoCorretiva,
          planoAcao,
          updatedAt: new Date(),
        },
      });

      // Registrar no histórico
      await criarHistorico(
        id,
        usuarioId,
        "ATUALIZACAO",
        "Não conformidade atualizada"
      );

      res.json(naoConformidadeAtualizada);
    } catch (error) {
      console.error("Erro ao atualizar não conformidade:", error);
      res.status(500).json({
        message: "Erro interno do servidor",
        error: error.message,
      });
    }
  },

  // Atualizar status da não conformidade
  async atualizarStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const usuarioId = req.user.id;

      // Verificar se a não conformidade existe
      const naoConformidadeExistente = await prisma.naoConformidade.findUnique({
        where: { id: parseInt(id) },
      });

      if (!naoConformidadeExistente) {
        return res.status(404).json({
          message: "Não conformidade não encontrada",
        });
      }

      const statusAnterior = naoConformidadeExistente.status;

      // Atualizar status
      const naoConformidadeAtualizada = await prisma.naoConformidade.update({
        where: { id: parseInt(id) },
        data: {
          status,
          updatedAt: new Date(),
          // Se o status for FECHADA, definir a data de resolução
          ...(status === "FECHADA" ? { dataResolucao: new Date() } : {}),
        },
      });

      // Registrar no histórico
      await criarHistorico(
        id,
        usuarioId,
        "MUDANCA_STATUS",
        `Status alterado de ${statusAnterior} para ${status}`,
        statusAnterior,
        status
      );

      res.json(naoConformidadeAtualizada);
    } catch (error) {
      console.error("Erro ao atualizar status:", error);
      res.status(500).json({
        message: "Erro interno do servidor",
        error: error.message,
      });
    }
  },

  // Adicionar comentário
  async adicionarComentario(req, res) {
    try {
      const { id } = req.params;
      const { comentario } = req.body;
      const usuarioId = req.user.id;

      // Verificar se a não conformidade existe
      const naoConformidade = await prisma.naoConformidade.findUnique({
        where: { id: parseInt(id) },
      });

      if (!naoConformidade) {
        return res.status(404).json({
          message: "Não conformidade não encontrada",
        });
      }

      // Buscar usuário para o registro
      const usuario = await prisma.usuario.findUnique({
        where: { id: usuarioId },
      });

      // Registrar comentário no histórico
      await criarHistorico(id, usuarioId, "COMENTARIO", comentario);

      res.json({
        message: "Comentário adicionado com sucesso",
        data: {
          usuario: usuario.nome,
          comentario,
          dataAcao: new Date(),
        },
      });
    } catch (error) {
      console.error("Erro ao adicionar comentário:", error);
      res.status(500).json({
        message: "Erro interno do servidor",
        error: error.message,
      });
    }
  },

  // Obter histórico da não conformidade
  async obterHistorico(req, res) {
    try {
      const { id } = req.params;

      // Verificar se a não conformidade existe
      const naoConformidade = await prisma.naoConformidade.findUnique({
        where: { id: parseInt(id) },
      });

      if (!naoConformidade) {
        return res.status(404).json({
          message: "Não conformidade não encontrada",
        });
      }

      // Buscar histórico usando o modelo correto
      const historico = await prisma.historicoNC.findMany({
        where: { naoConformidadeId: parseInt(id) },
        orderBy: { dataAcao: "desc" },
      });

      // Formatar os dados para a resposta
      const historicoFormatado = historico.map((item) => ({
        id: item.id,
        acao: item.acao,
        detalhes: item.detalhes,
        statusAnterior: item.statusAnterior,
        statusNovo: item.statusNovo,
        dataAcao: item.dataAcao,
        usuario: item.usuario || "Sistema",
      }));

      res.json({
        data: historicoFormatado,
      });
    } catch (error) {
      console.error("Erro ao obter histórico:", error);
      res.status(500).json({
        message: "Erro interno do servidor",
        error: error.message,
      });
    }
  },

  // Escalonar não conformidade
  async escalonar(req, res) {
    try {
      const { id } = req.params;
      const {
        motivo,
        novoResponsavel,
        prioridade,
        prazoNovo,
        acaoCorretiva,
        planoAcao,
        nivelEscalacao: novoNivelEscalacao,
      } = req.body;
      const usuarioId = req.user.id;

      // Verificar se a não conformidade existe
      const naoConformidadeExistente = await prisma.naoConformidade.findUnique({
        where: { id: parseInt(id) },
      });

      if (!naoConformidadeExistente) {
        return res.status(404).json({
          message: "Não conformidade não encontrada",
        });
      }

      const statusAnterior = naoConformidadeExistente.status;
      const responsavelAnterior = naoConformidadeExistente.responsavel;
      const prazoAnterior = naoConformidadeExistente.prazoResolucao;

      // Usar o nível de escalonamento fornecido ou incrementar o atual
      const nivelEscalacao = novoNivelEscalacao
        ? parseInt(novoNivelEscalacao)
        : (naoConformidadeExistente.nivelEscalacao || 0) + 1;

      // Atualizar não conformidade
      const naoConformidadeAtualizada = await prisma.naoConformidade.update({
        where: { id: parseInt(id) },
        data: {
          status: "ESCALONADA", // Atualizar o status para ESCALONADA
          responsavel: novoResponsavel,
          prioridade: prioridade || naoConformidadeExistente.prioridade,
          prazoResolucao: prazoNovo
            ? new Date(prazoNovo)
            : naoConformidadeExistente.prazoResolucao,
          acaoCorretiva:
            acaoCorretiva || naoConformidadeExistente.acaoCorretiva,
          planoAcao: planoAcao || naoConformidadeExistente.planoAcao,
          nivelEscalacao,
          escalonada: true,
          dataEscalacao: new Date(),
          responsavelEscalacao: req.user.nome,
          updatedAt: new Date(),
        },
      });

      // Registrar o escalonamento no modelo EscalonamentoNC
      await prisma.escalonamentoNC.create({
        data: {
          naoConformidadeId: parseInt(id),
          nivel: nivelEscalacao,
          responsavelAnterior,
          responsavelNovo: novoResponsavel,
          motivo,
          prazoAnterior,
          prazoNovo: prazoNovo ? new Date(prazoNovo) : null,
          dataEscalacao: new Date(),
          ativo: true,
          createdAt: new Date(),
        },
      });

      // Registrar no histórico
      await criarHistorico(
        id,
        usuarioId,
        "ESCALONAMENTO",
        `NC escalonada para ${novoResponsavel}. Motivo: ${motivo}. Nível de escalonamento: ${nivelEscalacao}`,
        statusAnterior,
        "ESCALONADA"
      );

      res.json(naoConformidadeAtualizada);
    } catch (error) {
      console.error("Erro ao escalonar não conformidade:", error);
      res.status(500).json({
        message: "Erro interno do servidor",
        error: error.message,
      });
    }
  },

  // Criar comunicação
  async criarComunicacao(req, res) {
    try {
      const { id } = req.params;
      const { destinatario, assunto, mensagem, tipoEnvio } = req.body;
      const usuarioId = req.user.id;

      // Verificar se a não conformidade existe
      const naoConformidade = await prisma.naoConformidade.findUnique({
        where: { id: parseInt(id) },
      });

      if (!naoConformidade) {
        return res.status(404).json({
          message: "Não conformidade não encontrada",
        });
      }

      // Criar comunicação usando o modelo correto
      const comunicacao = await prisma.comunicacaoNC.create({
        data: {
          naoConformidadeId: parseInt(id),
          destinatario,
          assunto,
          mensagem,
          tipoEnvio,
          dataEnvio: new Date(),
          enviado: true, // Simulando envio bem-sucedido
          createdAt: new Date(),
        },
      });

      // Registrar no histórico
      await criarHistorico(
        id,
        usuarioId,
        "COMUNICACAO",
        `Comunicação enviada para ${destinatario}. Assunto: ${assunto}`
      );

      res.json(comunicacao);
    } catch (error) {
      console.error("Erro ao criar comunicação:", error);
      res.status(500).json({
        message: "Erro interno do servidor",
        error: error.message,
      });
    }
  },

  // Listar comunicações
  async listarComunicacoes(req, res) {
    try {
      const { id } = req.params;

      // Verificar se a não conformidade existe
      const naoConformidade = await prisma.naoConformidade.findUnique({
        where: { id: parseInt(id) },
      });

      if (!naoConformidade) {
        return res.status(404).json({
          message: "Não conformidade não encontrada",
        });
      }

      // Buscar comunicações usando o modelo correto
      const comunicacoes = await prisma.comunicacaoNC.findMany({
        where: { naoConformidadeId: parseInt(id) },
        orderBy: { dataEnvio: "desc" },
      });

      res.json({
        data: comunicacoes,
      });
    } catch (error) {
      console.error("Erro ao listar comunicações:", error);
      res.status(500).json({
        message: "Erro interno do servidor",
        error: error.message,
      });
    }
  },

  // Listar usuários disponíveis (útil para atribuir responsáveis)
  async listarUsuarios(req, res) {
    try {
      const { filtro } = req.query;

      let where = { ativo: true };

      if (filtro) {
        where.OR = [
          { nome: { contains: filtro, mode: "insensitive" } },
          { email: { contains: filtro, mode: "insensitive" } },
        ];
      }

      const usuarios = await prisma.usuario.findMany({
        where,
        select: {
          id: true,
          nome: true,
          email: true,
        },
        orderBy: {
          nome: "asc",
        },
      });

      res.json({
        data: usuarios,
      });
    } catch (error) {
      console.error("Erro ao listar usuários:", error);
      res.status(500).json({
        message: "Erro interno do servidor",
        error: error.message,
      });
    }
  },

  // Atualizar prazo
  async atualizarPrazo(req, res) {
    try {
      const { id } = req.params;
      const { prazo, justificativa } = req.body;
      const usuarioId = req.user.id;

      // Verificar se a não conformidade existe
      const naoConformidadeExistente = await prisma.naoConformidade.findUnique({
        where: { id: parseInt(id) },
      });

      if (!naoConformidadeExistente) {
        return res.status(404).json({
          message: "Não conformidade não encontrada",
        });
      }

      const prazoAnterior = naoConformidadeExistente.prazoResolucao;

      // Atualizar prazo
      const naoConformidadeAtualizada = await prisma.naoConformidade.update({
        where: { id: parseInt(id) },
        data: {
          prazoResolucao: new Date(prazo),
          updatedAt: new Date(),
        },
      });

      // Registrar no histórico
      const detalheHistorico = justificativa
        ? `Prazo atualizado. Justificativa: ${justificativa}`
        : "Prazo atualizado";

      await criarHistorico(
        id,
        usuarioId,
        "ATUALIZACAO_PRAZO",
        detalheHistorico
      );

      res.json(naoConformidadeAtualizada);
    } catch (error) {
      console.error("Erro ao atualizar prazo:", error);
      res.status(500).json({
        message: "Erro interno do servidor",
        error: error.message,
      });
    }
  },

  // Atribuir responsável
  async atribuirResponsavel(req, res) {
    try {
      const { id } = req.params;
      const { responsavelId, observacao } = req.body;
      const usuarioId = req.user.id;

      // Verificar se a não conformidade existe
      const naoConformidadeExistente = await prisma.naoConformidade.findUnique({
        where: { id: parseInt(id) },
      });

      if (!naoConformidadeExistente) {
        return res.status(404).json({
          message: "Não conformidade não encontrada",
        });
      }

      // Buscar o usuário responsável
      const responsavel = await prisma.usuario.findUnique({
        where: { id: parseInt(responsavelId) },
      });

      if (!responsavel) {
        return res.status(404).json({
          message: "Usuário responsável não encontrado",
        });
      }

      const responsavelAnterior = naoConformidadeExistente.responsavel;

      // Atualizar responsável
      const naoConformidadeAtualizada = await prisma.naoConformidade.update({
        where: { id: parseInt(id) },
        data: {
          responsavel: responsavel.nome,
          updatedAt: new Date(),
        },
      });

      // Registrar no histórico
      const detalheHistorico = observacao
        ? `Responsável alterado de ${
            responsavelAnterior || "Não atribuído"
          } para ${responsavel.nome}. Observação: ${observacao}`
        : `Responsável alterado de ${
            responsavelAnterior || "Não atribuído"
          } para ${responsavel.nome}`;

      await criarHistorico(
        id,
        usuarioId,
        "ATRIBUICAO_RESPONSAVEL",
        detalheHistorico
      );

      res.json(naoConformidadeAtualizada);
    } catch (error) {
      console.error("Erro ao atribuir responsável:", error);
      res.status(500).json({
        message: "Erro interno do servidor",
        error: error.message,
      });
    }
  },

  // Enviar notificação
  async enviarNotificacao(req, res) {
    try {
      const { id } = req.params;
      const { tipo, mensagem } = req.body;
      const usuarioId = req.user.id;

      // Verificar se a não conformidade existe
      const naoConformidade = await prisma.naoConformidade.findUnique({
        where: { id: parseInt(id) },
      });

      if (!naoConformidade) {
        return res.status(404).json({
          message: "Não conformidade não encontrada",
        });
      }

      const { destinatario, assunto, mensagem: corpoMensagem } = mensagem;

      // Criar comunicação usando o modelo correto
      const comunicacao = await prisma.comunicacaoNC.create({
        data: {
          naoConformidadeId: parseInt(id),
          destinatario,
          assunto,
          mensagem: corpoMensagem,
          tipoEnvio: tipo || "EMAIL",
          dataEnvio: new Date(),
          enviado: true, // Simulando envio bem-sucedido
          createdAt: new Date(),
        },
      });

      // Registrar no histórico
      await criarHistorico(
        id,
        usuarioId,
        "NOTIFICACAO",
        `Notificação enviada para ${destinatario}. Assunto: ${assunto}`
      );

      res.json({
        message: "Notificação enviada com sucesso",
        data: comunicacao,
      });
    } catch (error) {
      console.error("Erro ao enviar notificação:", error);
      res.status(500).json({
        message: "Erro interno do servidor",
        error: error.message,
      });
    }
  },
};

module.exports = naoConformidadeController;
