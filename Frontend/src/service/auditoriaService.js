import api from "../api/config";

class AuditoriaService {
  // Listar auditorias
  async listarAuditorias(page = 1, limit = 10, status = null) {
    try {
      const params = { page, limit };
      if (status) params.status = status;

      const response = await api.get("/auditorias", { params });
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Erro ao listar auditorias"
      );
    }
  }

  // Buscar auditoria por ID
  async buscarAuditoria(id) {
    try {
      const response = await api.get(`/auditorias/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Erro ao buscar auditoria"
      );
    }
  }

  // Criar nova auditoria
  async criarAuditoria(dadosAuditoria) {
    try {
      const response = await api.post("/auditorias", dadosAuditoria);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Erro ao criar auditoria"
      );
    }
  }

  // Atualizar auditoria
  async atualizarAuditoria(id, dadosAtualizacao) {
    try {
      const response = await api.put(`/auditorias/${id}`, dadosAtualizacao);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Erro ao atualizar auditoria"
      );
    }
  }

  // Excluir auditoria
  async excluirAuditoria(id) {
    try {
      const response = await api.delete(`/auditorias/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Erro ao excluir auditoria"
      );
    }
  }

  // Finalizar auditoria
  async finalizarAuditoria(id) {
    try {
      const response = await api.put(`/auditorias/${id}/finalizar`);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Erro ao finalizar auditoria"
      );
    }
  }

  // Listar checklists para seleção
  async listarChecklists() {
    try {
      const response = await api.get("/auditorias/dados/checklists");
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Erro ao listar checklists"
      );
    }
  }

  // Listar usuários para seleção
  async listarUsuarios() {
    try {
      const response = await api.get("/auditorias/dados/usuarios");
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Erro ao listar usuários"
      );
    }
  }

  // Editar auditoria
  async editarAuditoria(id, dadosAtualizacao) {
    try {
      const response = await api.put(`/auditorias/${id}`, dadosAtualizacao);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Erro ao editar auditoria"
      );
    }
  }

  // Listar tipos de resposta
  async listarTiposResposta() {
    try {
      const response = await api.get("/auditorias/dados/tipos-resposta");
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Erro ao listar tipos de resposta"
      );
    }
  }

  // Listar perguntas do checklist
  async listarPerguntasChecklist(checklistId) {
    try {
      const response = await api.get(
        `/auditorias/dados/checklist/${checklistId}/perguntas`
      );
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Erro ao listar perguntas do checklist"
      );
    }
  }

  // Listar respostas da auditoria
  async listarRespostasAuditoria(auditoriaId) {
    try {
      const response = await api.get(`/auditorias/${auditoriaId}/respostas`);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Erro ao listar respostas da auditoria"
      );
    }
  }

  // Salvar resposta
  async salvarResposta(auditoriaId, dadosResposta) {
    try {
      const response = await api.post(
        `/auditorias/${auditoriaId}/respostas`,
        dadosResposta
      );
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Erro ao salvar resposta"
      );
    }
  }

  // Listar não conformidades
  async listarNaoConformidades(auditoriaId) {
    try {
      const response = await api.get(
        `/auditorias/${auditoriaId}/nao-conformidades`
      );
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Erro ao listar não conformidades"
      );
    }
  }

  // Formatar data para exibição
  formatarData(data) {
    if (!data) return "-";
    return new Date(data).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  // Formatar status para exibição
  formatarStatus(status) {
    const statusMap = {
      EM_ANDAMENTO: "Em Andamento",
      CONCLUIDA: "Concluída",
      CANCELADA: "Cancelada",
    };
    return statusMap[status] || status;
  }

  // Obter cor do status
  getCorStatus(status) {
    const coresStatus = {
      EM_ANDAMENTO: "blue",
      CONCLUIDA: "green",
      CANCELADA: "red",
    };
    return coresStatus[status] || "gray";
  }

  // Validar dados da auditoria
  validarDadosAuditoria(dados) {
    const erros = [];

    if (!dados.nome || dados.nome.trim().length < 3) {
      erros.push("Nome deve ter pelo menos 3 caracteres");
    }

    if (!dados.checklistId) {
      erros.push("Checklist é obrigatório");
    }

    if (!dados.usuarioId) {
      erros.push("Usuário responsável é obrigatório");
    }

    return erros;
  }

  // Métodos de compatibilidade com versão anterior
  async getAll() {
    const result = await this.listarAuditorias();
    return result.data;
  }

  async create(auditoriaData) {
    const result = await this.criarAuditoria(auditoriaData);
    return result.data;
  }

  async calcularPercentualAderencia(id) {
    const result = await this.buscarAuditoria(id);
    return {
      percentualAderencia: result.data.percentualAderencia || 0,
      respostasConformes: result.data.respostasConformes || 0,
      respostasNaoConformes: result.data.respostasNaoConformes || 0,
      respostasNA: result.data.respostasNA || 0,
      totalPerguntas: result.data.totalPerguntas || 0,
    };
  }
}

export const auditoriaService = new AuditoriaService();
export default auditoriaService;
