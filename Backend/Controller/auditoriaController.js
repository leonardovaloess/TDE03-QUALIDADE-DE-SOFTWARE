const auditoriaService = require("../Service/auditoriaService");

class AuditoriaController {
  // GET /api/auditorias - Listar auditorias
  async listarAuditorias(req, res) {
    try {
      const { page = 1, limit = 10, status } = req.query;

      const resultado = await auditoriaService.listarAuditorias(
        page,
        limit,
        status
      );

      res.status(200).json({
        success: true,
        data: resultado.auditorias,
        pagination: resultado.pagination,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // GET /api/auditorias/:id - Buscar auditoria por ID
  async buscarAuditoria(req, res) {
    try {
      const { id } = req.params;

      const auditoria = await auditoriaService.buscarAuditoriaPorId(id);

      res.status(200).json({
        success: true,
        data: auditoria,
      });
    } catch (error) {
      const statusCode = error.message.includes("não encontrada") ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  // POST /api/auditorias - Criar nova auditoria
  async criarAuditoria(req, res) {
    try {
      const dadosAuditoria = req.body;

      // Validação básica
      if (
        !dadosAuditoria.nome ||
        !dadosAuditoria.checklistId ||
        !dadosAuditoria.usuarioId
      ) {
        return res.status(400).json({
          success: false,
          message: "Nome, checklistId e usuarioId são obrigatórios",
        });
      }

      const novaAuditoria = await auditoriaService.criarAuditoria(
        dadosAuditoria
      );

      res.status(201).json({
        success: true,
        data: novaAuditoria,
        message: "Auditoria criada com sucesso",
      });
    } catch (error) {
      const statusCode = error.message.includes("não encontrado") ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  // PUT /api/auditorias/:id - Atualizar auditoria
  async atualizarAuditoria(req, res) {
    try {
      const { id } = req.params;
      const dadosAtualizacao = req.body;

      const auditoriaAtualizada = await auditoriaService.atualizarAuditoria(
        id,
        dadosAtualizacao
      );

      res.status(200).json({
        success: true,
        data: auditoriaAtualizada,
        message: "Auditoria atualizada com sucesso",
      });
    } catch (error) {
      const statusCode = error.message.includes("não encontrada") ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  // DELETE /api/auditorias/:id - Excluir auditoria
  async excluirAuditoria(req, res) {
    try {
      const { id } = req.params;

      const resultado = await auditoriaService.excluirAuditoria(id);

      res.status(200).json({
        success: true,
        message: resultado.message,
      });
    } catch (error) {
      const statusCode = error.message.includes("não encontrada") ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  // PUT /api/auditorias/:id/finalizar - Finalizar auditoria
  async finalizarAuditoria(req, res) {
    try {
      const { id } = req.params;

      const auditoriaFinalizada = await auditoriaService.finalizarAuditoria(id);

      res.status(200).json({
        success: true,
        data: auditoriaFinalizada,
        message: "Auditoria finalizada com sucesso",
      });
    } catch (error) {
      const statusCode = error.message.includes("não encontrada") ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  // GET /api/auditorias/dados/checklists - Listar checklists para seleção
  async listarChecklists(req, res) {
    try {
      const checklists = await auditoriaService.listarChecklistsAtivos();

      res.status(200).json({
        success: true,
        data: checklists,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // GET /api/auditorias/dados/usuarios - Listar usuários para seleção
  async listarUsuarios(req, res) {
    try {
      const usuarios = await auditoriaService.listarUsuariosAtivos();

      res.status(200).json({
        success: true,
        data: usuarios,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // GET /api/auditorias/dados/tipos-resposta - Listar tipos de resposta
  async listarTiposResposta(req, res) {
    try {
      const tiposResposta = await auditoriaService.listarTiposResposta();

      res.status(200).json({
        success: true,
        data: tiposResposta,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // GET /api/auditorias/dados/checklist/:id/perguntas - Listar perguntas do checklist
  async listarPerguntasChecklist(req, res) {
    try {
      const { id } = req.params;
      const perguntas = await auditoriaService.listarPerguntasChecklist(id);

      res.status(200).json({
        success: true,
        data: perguntas,
      });
    } catch (error) {
      const statusCode = error.message.includes("não encontrado") ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  // GET /api/auditorias/:id/respostas - Listar respostas da auditoria
  async listarRespostasAuditoria(req, res) {
    try {
      const { id } = req.params;
      const respostas = await auditoriaService.listarRespostasAuditoria(id);

      res.status(200).json({
        success: true,
        data: respostas,
      });
    } catch (error) {
      const statusCode = error.message.includes("não encontrada") ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  // POST /api/auditorias/:id/respostas - Salvar resposta
  async salvarResposta(req, res) {
    try {
      const { id } = req.params;
      const dadosResposta = req.body;

      // Validação básica
      if (!dadosResposta.perguntaId || !dadosResposta.tipoRespostaId) {
        return res.status(400).json({
          success: false,
          message: "perguntaId e tipoRespostaId são obrigatórios",
        });
      }

      const resposta = await auditoriaService.salvarResposta(id, dadosResposta);

      res.status(200).json({
        success: true,
        data: resposta,
        message: "Resposta salva com sucesso",
      });
    } catch (error) {
      const statusCode = error.message.includes("não encontrada") ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  // GET /api/auditorias/:id/nao-conformidades - Listar não conformidades
  async listarNaoConformidades(req, res) {
    try {
      const { id } = req.params;
      const naoConformidades = await auditoriaService.listarNaoConformidades(
        id
      );

      res.status(200).json({
        success: true,
        data: naoConformidades,
      });
    } catch (error) {
      const statusCode = error.message.includes("não encontrada") ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }
}

module.exports = new AuditoriaController();
