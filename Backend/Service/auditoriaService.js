const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

class AuditoriaService {
  // Listar todas as auditorias com paginação
  async listarAuditorias(page = 1, limit = 10, status = null) {
    try {
      const skip = (page - 1) * limit;

      const where = {};
      if (status) {
        where.status = status;
      }

      const [auditorias, total] = await Promise.all([
        prisma.auditoria.findMany({
          where,
          skip,
          take: parseInt(limit),
          include: {
            checklist: {
              select: {
                id: true,
                nome: true,
              },
            },
            usuario: {
              select: {
                id: true,
                nome: true,
                email: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        }),
        prisma.auditoria.count({ where }),
      ]);

      return {
        auditorias,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw new Error(`Erro ao listar auditorias: ${error.message}`);
    }
  }

  // Criar nova auditoria
  async criarAuditoria(dadosAuditoria) {
    try {
      const { nome, checklistId, usuarioId, observacoes, dataInicio, dataFim } =
        dadosAuditoria;

      // Verificar se o checklist existe
      const checklist = await prisma.checklist.findUnique({
        where: { id: parseInt(checklistId) },
      });

      if (!checklist) {
        throw new Error("Checklist não encontrado");
      }

      // Verificar se o usuário existe
      const usuario = await prisma.usuario.findUnique({
        where: { id: parseInt(usuarioId) },
      });

      if (!usuario) {
        throw new Error("Usuário não encontrado");
      }

      // Preparar dados para criação
      const dadosParaCriacao = {
        nome,
        checklistId: parseInt(checklistId),
        usuarioId: parseInt(usuarioId),
        observacoes,
        status: "EM_ANDAMENTO",
      };

      // Adicionar dataInicio se fornecida, senão usar data atual
      if (dataInicio) {
        dadosParaCriacao.dataInicio = new Date(dataInicio);
      }

      // Adicionar dataFim se fornecida
      if (dataFim) {
        dadosParaCriacao.dataFim = new Date(dataFim);
      }

      const novaAuditoria = await prisma.auditoria.create({
        data: dadosParaCriacao,
        include: {
          checklist: {
            select: {
              id: true,
              nome: true,
            },
          },
          usuario: {
            select: {
              id: true,
              nome: true,
              email: true,
            },
          },
        },
      });

      return novaAuditoria;
    } catch (error) {
      throw new Error(`Erro ao criar auditoria: ${error.message}`);
    }
  }

  // Buscar auditoria por ID
  async buscarAuditoriaPorId(id) {
    try {
      const auditoria = await prisma.auditoria.findUnique({
        where: { id: parseInt(id) },
        include: {
          checklist: {
            select: {
              id: true,
              nome: true,
            },
          },
          usuario: {
            select: {
              id: true,
              nome: true,
              email: true,
            },
          },
        },
      });

      if (!auditoria) {
        throw new Error("Auditoria não encontrada");
      }

      return auditoria;
    } catch (error) {
      throw new Error(`Erro ao buscar auditoria: ${error.message}`);
    }
  }

  // Atualizar auditoria
  async atualizarAuditoria(id, dadosAtualizacao) {
    try {
      const auditoriaExistente = await prisma.auditoria.findUnique({
        where: { id: parseInt(id) },
      });

      if (!auditoriaExistente) {
        throw new Error("Auditoria não encontrada");
      }

      // Processar dados de atualização
      const dadosProcessados = { ...dadosAtualizacao };

      // Converter dataInicio se fornecida
      if (dadosProcessados.dataInicio) {
        dadosProcessados.dataInicio = new Date(dadosProcessados.dataInicio);
      }

      // Converter dataFim se fornecida
      if (dadosProcessados.dataFim) {
        dadosProcessados.dataFim = new Date(dadosProcessados.dataFim);
      }

      const auditoriaAtualizada = await prisma.auditoria.update({
        where: { id: parseInt(id) },
        data: dadosProcessados,
        include: {
          checklist: {
            select: {
              id: true,
              nome: true,
            },
          },
          usuario: {
            select: {
              id: true,
              nome: true,
              email: true,
            },
          },
        },
      });

      return auditoriaAtualizada;
    } catch (error) {
      throw new Error(`Erro ao atualizar auditoria: ${error.message}`);
    }
  }

  // Excluir auditoria
  async excluirAuditoria(id) {
    try {
      const auditoriaExistente = await prisma.auditoria.findUnique({
        where: { id: parseInt(id) },
      });

      if (!auditoriaExistente) {
        throw new Error("Auditoria não encontrada");
      }

      await prisma.auditoria.delete({
        where: { id: parseInt(id) },
      });

      return { message: "Auditoria excluída com sucesso" };
    } catch (error) {
      throw new Error(`Erro ao excluir auditoria: ${error.message}`);
    }
  }

  // Finalizar auditoria
  async finalizarAuditoria(id) {
    try {
      const auditoria = await prisma.auditoria.findUnique({
        where: { id: parseInt(id) },
      });

      if (!auditoria) {
        throw new Error("Auditoria não encontrada");
      }

      if (auditoria.status === "CONCLUIDA") {
        throw new Error("Auditoria já está concluída");
      }

      // Calcular percentual de aderência
      const respostas = await prisma.resposta.findMany({
        where: { auditoriaId: parseInt(id) },
        include: {
          tipoResposta: true,
        },
      });

      const totalPerguntas = respostas.length;
      const conformes = respostas.filter(
        (r) => r.tipoResposta.codigo === "SIM"
      ).length;
      const naoConformes = respostas.filter(
        (r) => r.tipoResposta.codigo === "NAO"
      ).length;
      const naoAplicaveis = respostas.filter(
        (r) => r.tipoResposta.codigo === "NA"
      ).length;

      // Cálculo: apenas conformes sobre aplicáveis (total - N.A.)
      const aplicaveis = totalPerguntas - naoAplicaveis;
      const percentualAderencia =
        aplicaveis > 0 ? (conformes / aplicaveis) * 100 : 0;

      const auditoriaFinalizada = await prisma.auditoria.update({
        where: { id: parseInt(id) },
        data: {
          status: "CONCLUIDA",
          dataFim: new Date(),
          percentualAderencia: Math.round(percentualAderencia * 100) / 100, // 2 casas decimais
          totalPerguntas,
          respostasConformes: conformes,
          respostasNaoConformes: naoConformes,
          respostasNA: naoAplicaveis,
        },
        include: {
          checklist: {
            select: {
              id: true,
              nome: true,
            },
          },
          usuario: {
            select: {
              id: true,
              nome: true,
              email: true,
            },
          },
        },
      });

      return auditoriaFinalizada;
    } catch (error) {
      throw new Error(`Erro ao finalizar auditoria: ${error.message}`);
    }
  }

  // Buscar checklists ativos para seleção
  async listarChecklistsAtivos() {
    try {
      return await prisma.checklist.findMany({
        where: { ativo: true },
        select: {
          id: true,
          nome: true,
          descricao: true,
        },
        orderBy: { nome: "asc" },
      });
    } catch (error) {
      throw new Error(`Erro ao listar checklists: ${error.message}`);
    }
  }

  // Buscar usuários ativos para seleção
  async listarUsuariosAtivos() {
    try {
      return await prisma.usuario.findMany({
        where: { ativo: true },
        select: {
          id: true,
          nome: true,
          email: true,
        },
        orderBy: { nome: "asc" },
      });
    } catch (error) {
      throw new Error(`Erro ao listar usuários: ${error.message}`);
    }
  }

  // Listar tipos de resposta
  async listarTiposResposta() {
    try {
      return await prisma.tipoResposta.findMany({
        select: {
          id: true,
          nome: true,
          codigo: true,
          descricao: true,
        },
        orderBy: { id: "asc" },
      });
    } catch (error) {
      throw new Error(`Erro ao listar tipos de resposta: ${error.message}`);
    }
  }

  // Listar perguntas do checklist
  async listarPerguntasChecklist(checklistId) {
    try {
      const checklist = await prisma.checklist.findUnique({
        where: { id: parseInt(checklistId) },
      });

      if (!checklist) {
        throw new Error("Checklist não encontrado");
      }

      return await prisma.pergunta.findMany({
        where: { checklistId: parseInt(checklistId) },
        select: {
          id: true,
          texto: true,
          descricao: true,
          ordem: true,
        },
        orderBy: { ordem: "asc" },
      });
    } catch (error) {
      throw new Error(`Erro ao listar perguntas: ${error.message}`);
    }
  }

  // Listar respostas da auditoria
  async listarRespostasAuditoria(auditoriaId) {
    try {
      const auditoria = await prisma.auditoria.findUnique({
        where: { id: parseInt(auditoriaId) },
      });

      if (!auditoria) {
        throw new Error("Auditoria não encontrada");
      }

      return await prisma.resposta.findMany({
        where: { auditoriaId: parseInt(auditoriaId) },
        include: {
          pergunta: {
            select: {
              id: true,
              texto: true,
              descricao: true,
              ordem: true,
            },
          },
          tipoResposta: {
            select: {
              id: true,
              nome: true,
              codigo: true,
            },
          },
        },
        orderBy: {
          pergunta: {
            ordem: "asc",
          },
        },
      });
    } catch (error) {
      throw new Error(`Erro ao listar respostas: ${error.message}`);
    }
  }

  // Salvar resposta
  async salvarResposta(auditoriaId, dadosResposta) {
    try {
      const { perguntaId, tipoRespostaId, observacao } = dadosResposta;

      // Verificar se a auditoria existe e está em andamento
      const auditoria = await prisma.auditoria.findUnique({
        where: { id: parseInt(auditoriaId) },
      });

      if (!auditoria) {
        throw new Error("Auditoria não encontrada");
      }

      if (auditoria.status !== "EM_ANDAMENTO") {
        throw new Error(
          "Não é possível alterar respostas de uma auditoria finalizada"
        );
      }

      // Verificar se a pergunta existe
      const pergunta = await prisma.pergunta.findUnique({
        where: { id: parseInt(perguntaId) },
      });

      if (!pergunta) {
        throw new Error("Pergunta não encontrada");
      }

      // Verificar se o tipo de resposta existe
      const tipoResposta = await prisma.tipoResposta.findUnique({
        where: { id: parseInt(tipoRespostaId) },
      });

      if (!tipoResposta) {
        throw new Error("Tipo de resposta não encontrado");
      }

      // Verificar se já existe uma resposta para esta pergunta
      const respostaExistente = await prisma.resposta.findFirst({
        where: {
          auditoriaId: parseInt(auditoriaId),
          perguntaId: parseInt(perguntaId),
        },
      });

      let resposta;
      if (respostaExistente) {
        // Atualizar resposta existente
        resposta = await prisma.resposta.update({
          where: { id: respostaExistente.id },
          data: {
            tipoRespostaId: parseInt(tipoRespostaId),
            observacao: observacao || null,
          },
          include: {
            pergunta: {
              select: {
                id: true,
                texto: true,
                descricao: true,
              },
            },
            tipoResposta: {
              select: {
                id: true,
                nome: true,
                codigo: true,
              },
            },
          },
        });
      } else {
        // Criar nova resposta
        resposta = await prisma.resposta.create({
          data: {
            auditoriaId: parseInt(auditoriaId),
            perguntaId: parseInt(perguntaId),
            tipoRespostaId: parseInt(tipoRespostaId),
            observacao: observacao || null,
          },
          include: {
            pergunta: {
              select: {
                id: true,
                texto: true,
                descricao: true,
              },
            },
            tipoResposta: {
              select: {
                id: true,
                nome: true,
                codigo: true,
              },
            },
          },
        });
      }

      // Se a resposta for "NAO", criar não conformidade automaticamente
      if (tipoResposta.codigo === "NAO") {
        console.log(
          `Criando não conformidade para resposta ${resposta.id} - pergunta: ${pergunta.texto}`
        );
        await this.criarNaoConformidade(resposta.id, pergunta.texto);
      }

      return resposta;
    } catch (error) {
      throw new Error(`Erro ao salvar resposta: ${error.message}`);
    }
  }

  // Criar não conformidade automaticamente
  async criarNaoConformidade(respostaId, descricao) {
    try {
      console.log(
        `Tentando criar não conformidade para resposta ID: ${respostaId}`
      );

      // Verificar se já existe uma não conformidade para esta resposta
      const naoConformidadeExistente = await prisma.naoConformidade.findFirst({
        where: { respostaId: parseInt(respostaId) },
      });

      if (!naoConformidadeExistente) {
        const novaNC = await prisma.naoConformidade.create({
          data: {
            respostaId: parseInt(respostaId),
            descricao: `Não conformidade identificada: ${descricao}`,
            status: "ABERTA",
          },
        });
        console.log(`Não conformidade criada com sucesso. ID: ${novaNC.id}`);
      } else {
        console.log(`Não conformidade já existe para a resposta ${respostaId}`);
      }
    } catch (error) {
      console.error("Erro ao criar não conformidade:", error.message);
      console.error("Stack trace:", error.stack);
      // Não propagar o erro para não quebrar o fluxo principal
    }
  }

  // Listar não conformidades da auditoria
  async listarNaoConformidades(auditoriaId) {
    try {
      const auditoria = await prisma.auditoria.findUnique({
        where: { id: parseInt(auditoriaId) },
      });

      if (!auditoria) {
        throw new Error("Auditoria não encontrada");
      }

      return await prisma.naoConformidade.findMany({
        where: {
          resposta: {
            auditoriaId: parseInt(auditoriaId),
          },
        },
        include: {
          resposta: {
            include: {
              pergunta: {
                select: {
                  id: true,
                  texto: true,
                },
              },
              tipoResposta: {
                select: {
                  id: true,
                  nome: true,
                  codigo: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: "asc",
        },
      });
    } catch (error) {
      throw new Error(`Erro ao listar não conformidades: ${error.message}`);
    }
  }
}

module.exports = new AuditoriaService();
