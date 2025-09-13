import api from "../api/config";

export const naoConformidadeService = {
  // Listar não conformidades com filtros
  async listar(params = {}) {
    try {
      const response = await api.get("/nao-conformidades", { params });
      return response.data;
    } catch (error) {
      console.error("Erro ao listar não conformidades:", error);
      throw error;
    }
  },

  // Obter não conformidade por ID
  async obterPorId(id) {
    try {
      const response = await api.get(`/nao-conformidades/${id}`);
      return response.data;
    } catch (error) {
      console.error("Erro ao obter não conformidade:", error);
      throw error;
    }
  },

  // Criar nova não conformidade
  async criar(naoConformidade) {
    try {
      const response = await api.post("/nao-conformidades", naoConformidade);
      return response.data;
    } catch (error) {
      console.error("Erro ao criar não conformidade:", error);
      throw error;
    }
  },

  // Atualizar não conformidade
  async atualizar(id, naoConformidade) {
    try {
      const response = await api.put(
        `/nao-conformidades/${id}`,
        naoConformidade
      );
      return response.data;
    } catch (error) {
      console.error("Erro ao atualizar não conformidade:", error);
      throw error;
    }
  },

  // Excluir não conformidade
  async excluir(id) {
    try {
      const response = await api.delete(`/nao-conformidades/${id}`);
      return response.data;
    } catch (error) {
      console.error("Erro ao excluir não conformidade:", error);
      throw error;
    }
  },

  // Atualizar status da não conformidade
  async atualizarStatus(id, status) {
    try {
      const response = await api.patch(`/nao-conformidades/${id}/status`, {
        status,
      });
      return response.data;
    } catch (error) {
      console.error("Erro ao atualizar status:", error);
      throw error;
    }
  },

  // Adicionar comentário/observação
  async adicionarComentario(id, comentario) {
    try {
      const response = await api.post(`/nao-conformidades/${id}/comentarios`, {
        comentario,
      });
      return response.data;
    } catch (error) {
      console.error("Erro ao adicionar comentário:", error);
      throw error;
    }
  },

  // Obter histórico de alterações
  async obterHistorico(id) {
    try {
      const response = await api.get(`/nao-conformidades/${id}/historico`);
      return response.data;
    } catch (error) {
      console.error("Erro ao obter histórico:", error);
      throw error;
    }
  },

  // Anexar arquivo
  async anexarArquivo(id, arquivo) {
    try {
      const formData = new FormData();
      formData.append("arquivo", arquivo);

      const response = await api.post(
        `/nao-conformidades/${id}/anexos`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error("Erro ao anexar arquivo:", error);
      throw error;
    }
  },

  // Remover anexo
  async removerAnexo(id, anexoId) {
    try {
      const response = await api.delete(
        `/nao-conformidades/${id}/anexos/${anexoId}`
      );
      return response.data;
    } catch (error) {
      console.error("Erro ao remover anexo:", error);
      throw error;
    }
  },

  // Escalonar não conformidade
  async escalonar(id, motivo, novoResponsavel) {
    try {
      const response = await api.post(
        `/nao-conformidades/${id}/escalonamento`,
        {
          motivo,
          novoResponsavel,
        }
      );
      return response.data;
    } catch (error) {
      console.error("Erro ao escalonar não conformidade:", error);
      throw error;
    }
  },

  // Obter estatísticas de NC por auditoria
  async obterEstatisticas(auditoriaId) {
    try {
      const response = await api.get(
        `/nao-conformidades/estatisticas/${auditoriaId}`
      );
      return response.data;
    } catch (error) {
      console.error("Erro ao obter estatísticas:", error);
      throw error;
    }
  },

  // Exportar relatório
  async exportarRelatorio(params = {}) {
    try {
      const response = await api.get("/nao-conformidades/relatorio", {
        params,
        responseType: "blob",
      });
      return response.data;
    } catch (error) {
      console.error("Erro ao exportar relatório:", error);
      throw error;
    }
  },

  // Buscar usuários disponíveis para atribuição
  async buscarUsuarios(filtro = "") {
    try {
      const response = await api.get("/usuarios", {
        params: { filtro, ativo: true },
      });
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar usuários:", error);
      throw error;
    }
  },

  // Notificar envolvidos sobre mudanças
  async notificar(id, tipo, mensagem) {
    try {
      const response = await api.post(`/nao-conformidades/${id}/notificacoes`, {
        tipo,
        mensagem,
      });
      return response.data;
    } catch (error) {
      console.error("Erro ao enviar notificação:", error);
      throw error;
    }
  },

  // Listar todas as comunicações de uma NC
  async listarComunicacoes(id) {
    try {
      const response = await api.get(`/nao-conformidades/${id}/comunicacoes`);
      return response.data;
    } catch (error) {
      console.error("Erro ao listar comunicações:", error);
      throw error;
    }
  },

  // Criar uma nova comunicação
  async criarComunicacao(id, comunicacao) {
    try {
      const response = await api.post(
        `/nao-conformidades/${id}/comunicacoes`,
        comunicacao
      );
      return response.data;
    } catch (error) {
      console.error("Erro ao criar comunicação:", error);
      throw error;
    }
  },

  // Listar comentários de uma NC
  async listarComentarios(id) {
    try {
      const response = await api.get(`/nao-conformidades/${id}/comentarios`);
      return response.data;
    } catch (error) {
      console.error("Erro ao listar comentários:", error);
      throw error;
    }
  },

  // Atribuir responsável para a NC
  async atribuirResponsavel(id, responsavelId, observacao = "") {
    try {
      const response = await api.patch(`/nao-conformidades/${id}/responsavel`, {
        responsavelId,
        observacao,
      });
      return response.data;
    } catch (error) {
      console.error("Erro ao atribuir responsável:", error);
      throw error;
    }
  },

  // Atualizar prazo da NC
  async atualizarPrazo(id, novoPrazo, justificativa = "") {
    try {
      const response = await api.patch(`/nao-conformidades/${id}/prazo`, {
        prazo: novoPrazo,
        justificativa,
      });
      return response.data;
    } catch (error) {
      console.error("Erro ao atualizar prazo:", error);
      throw error;
    }
  },
};
