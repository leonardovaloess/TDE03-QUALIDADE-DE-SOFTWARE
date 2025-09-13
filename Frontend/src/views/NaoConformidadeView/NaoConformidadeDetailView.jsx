import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { naoConformidadeService } from "../../service/naoConformidadeService";
import "./NaoConformidadeDetailView.scss";

const NaoConformidadeDetailView = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [nc, setNC] = useState(null);
  const [historico, setHistorico] = useState([]);
  const [comentarios, setComentarios] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [comunicacoes, setComunicacoes] = useState([]);
  const [activeTab, setActiveTab] = useState("detalhes");

  // Campos de edição
  const [editForm, setEditForm] = useState({
    responsavel: "",
    prazoResolucao: "",
    prioridade: "",
    status: "",
    descricao: "",
    acaoCorretiva: "",
    planoAcao: "",
  });

  // Form para novo comentário
  const [novoComentario, setNovoComentario] = useState("");

  // Form para escalonamento
  const [escalonamentoForm, setEscalonamentoForm] = useState({
    motivo: "",
    novoResponsavel: "",
    prioridade: "",
    prazoNovo: "",
    acaoCorretiva: "",
    planoAcao: "",
    nivelEscalacao: "",
  });

  // Form para comunicação
  const [comunicacaoForm, setComunicacaoForm] = useState({
    destinatario: "",
    assunto: "",
    mensagem: "",
    tipoEnvio: "EMAIL",
  });

  // Modal states
  const [showEscalonamentoModal, setShowEscalonamentoModal] = useState(false);
  const [showComunicacaoModal, setShowComunicacaoModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);

  useEffect(() => {
    if (id) {
      carregarDados();
      carregarUsuarios();
    }
  }, [id]);

  const carregarDados = async () => {
    try {
      setLoading(true);
      setError(null);

      // Carregar detalhes da não conformidade
      const ncData = await naoConformidadeService.obterPorId(id);
      setNC(ncData);

      // Inicializar form com os dados atuais
      setEditForm({
        responsavel: ncData.responsavel || "",
        prazoResolucao: ncData.prazoResolucao
          ? new Date(ncData.prazoResolucao).toISOString().split("T")[0]
          : "",
        prioridade: ncData.prioridade || "MEDIA",
        status: ncData.status || "ABERTA",
        descricao: ncData.descricao || "",
        acaoCorretiva: ncData.acaoCorretiva || "",
        planoAcao: ncData.planoAcao || "",
      });

      // Carregar histórico de alterações
      const historicoData = await naoConformidadeService.obterHistorico(id);
      setHistorico(historicoData.data || []);

      // Carregar comentários (assumimos que são retornados junto com o histórico)
      const comentariosData = historicoData.data
        ? historicoData.data.filter((h) => h.acao === "COMENTARIO")
        : [];
      setComentarios(comentariosData);

      // Carregar comunicações
      try {
        const comunicacoesData =
          await naoConformidadeService.listarComunicacoes(id);
        setComunicacoes(comunicacoesData.data || []);
      } catch (err) {
        console.error("Erro ao carregar comunicações:", err);
        setComunicacoes([]);
      }
    } catch (err) {
      console.error("Erro ao carregar dados da não conformidade:", err);
      setError("Erro ao carregar dados. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const carregarUsuarios = async () => {
    try {
      const response = await naoConformidadeService.buscarUsuarios();
      setUsuarios(response.data || []);
    } catch (err) {
      console.error("Erro ao carregar usuários:", err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEscalonamentoChange = (e) => {
    const { name, value } = e.target;
    setEscalonamentoForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleComunicacaoChange = (e) => {
    const { name, value } = e.target;
    setComunicacaoForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const salvarAlteracoes = async () => {
    try {
      setLoading(true);

      // Preparar dados para envio
      const dadosAtualizados = {
        ...editForm,
        prazoResolucao: editForm.prazoResolucao
          ? new Date(editForm.prazoResolucao).toISOString()
          : null,
      };

      // Enviar atualização
      await naoConformidadeService.atualizar(id, dadosAtualizados);

      // Recarregar dados
      await carregarDados();

      alert("Não conformidade atualizada com sucesso!");
    } catch (err) {
      console.error("Erro ao atualizar não conformidade:", err);
      alert("Erro ao atualizar não conformidade. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const atualizarStatus = async (novoStatus) => {
    try {
      setLoading(true);
      await naoConformidadeService.atualizarStatus(id, novoStatus);
      setShowStatusModal(false);
      await carregarDados();
      alert("Status atualizado com sucesso!");
    } catch (err) {
      console.error("Erro ao atualizar status:", err);
      alert("Erro ao atualizar status. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const enviarComentario = async () => {
    if (!novoComentario.trim()) return;

    try {
      setLoading(true);
      await naoConformidadeService.adicionarComentario(id, novoComentario);
      setNovoComentario("");
      await carregarDados();
    } catch (err) {
      console.error("Erro ao adicionar comentário:", err);
      alert("Erro ao adicionar comentário. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const enviarEscalonamento = async () => {
    if (!escalonamentoForm.motivo || !escalonamentoForm.novoResponsavel) {
      alert("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    try {
      setLoading(true);
      await naoConformidadeService.escalonar(id, escalonamentoForm);

      setShowEscalonamentoModal(false);
      setEscalonamentoForm({
        motivo: "",
        novoResponsavel: "",
        prioridade: "",
        prazoNovo: "",
        acaoCorretiva: "",
        planoAcao: "",
        nivelEscalacao: "",
      });

      await carregarDados();
      alert("Não conformidade escalonada com sucesso!");
    } catch (err) {
      console.error("Erro ao escalonar não conformidade:", err);
      alert("Erro ao escalonar não conformidade. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const enviarComunicacao = async () => {
    if (
      !comunicacaoForm.destinatario ||
      !comunicacaoForm.assunto ||
      !comunicacaoForm.mensagem
    ) {
      alert("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    try {
      setLoading(true);
      await naoConformidadeService.notificar(id, comunicacaoForm.tipoEnvio, {
        destinatario: comunicacaoForm.destinatario,
        assunto: comunicacaoForm.assunto,
        mensagem: comunicacaoForm.mensagem,
      });

      setShowComunicacaoModal(false);
      setComunicacaoForm({
        destinatario: "",
        assunto: "",
        mensagem: "",
        tipoEnvio: "EMAIL",
      });

      await carregarDados();
      alert("Comunicação enviada com sucesso!");
    } catch (err) {
      console.error("Erro ao enviar comunicação:", err);
      alert("Erro ao enviar comunicação. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      ABERTA: { label: "Aberta", class: "status-aberta" },
      EM_ANALISE: { label: "Em Análise", class: "status-analise" },
      EM_CORRECAO: { label: "Em Correção", class: "status-correcao" },
      VERIFICADA: { label: "Verificada", class: "status-verificada" },
      FECHADA: { label: "Fechada", class: "status-fechada" },
      CANCELADA: { label: "Cancelada", class: "status-cancelada" },
    };

    const statusInfo = statusMap[status] || {
      label: status,
      class: "status-default",
    };

    return (
      <span className={`status-badge ${statusInfo.class}`}>
        {statusInfo.label}
      </span>
    );
  };

  const getPrioridadeBadge = (prioridade) => {
    const prioridadeMap = {
      BAIXA: { label: "Baixa", class: "prioridade-baixa" },
      MEDIA: { label: "Média", class: "prioridade-media" },
      ALTA: { label: "Alta", class: "prioridade-alta" },
      CRITICA: { label: "Crítica", class: "prioridade-critica" },
    };

    const prioridadeInfo = prioridadeMap[prioridade] || {
      label: prioridade,
      class: "prioridade-default",
    };

    return (
      <span className={`prioridade-badge ${prioridadeInfo.class}`}>
        {prioridadeInfo.label}
      </span>
    );
  };

  const formatarData = (data) => {
    if (!data) return "N/A";
    return new Date(data).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading && !nc) {
    return (
      <div className="nc-detail-view">
        <div className="loading">
          Carregando detalhes da não conformidade...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="nc-detail-view">
        <div className="error-message">{error}</div>
      </div>
    );
  }

  if (!nc) {
    return (
      <div className="nc-detail-view">
        <div className="error-message">Não conformidade não encontrada.</div>
      </div>
    );
  }

  const proximosStatusDisponiveis = () => {
    const fluxo = {
      ABERTA: ["EM_ANALISE", "CANCELADA"],
      EM_ANALISE: ["EM_CORRECAO", "FECHADA", "CANCELADA"],
      EM_CORRECAO: ["VERIFICADA", "EM_ANALISE", "CANCELADA"],
      VERIFICADA: ["FECHADA", "EM_CORRECAO", "CANCELADA"],
      FECHADA: ["ABERTA"],
      CANCELADA: ["ABERTA"],
      ESCALONADA: ["CONCLUIDA", "CANCELADA"],
    };

    return fluxo[nc.status] || [];
  };

  return (
    <div className="nc-detail-view">
      <div className="nc-header">
        <div className="header-left">
          <button
            className="btn btn-secondary btn-back"
            onClick={() => navigate(-1)}
          >
            ← Voltar
          </button>
          <div className="header-info">
            <h1>
              Não Conformidade #{nc.id} {getStatusBadge(nc.status)}{" "}
              {getPrioridadeBadge(nc.prioridade)}
            </h1>
            {nc.resposta && (
              <p className="auditoria-info">
                Auditoria: {nc.resposta.auditoria?.nome || "N/A"}
              </p>
            )}
          </div>
        </div>
        <div className="header-actions">
          <button
            className="btn btn-warning"
            onClick={() => setShowStatusModal(true)}
          >
            Mudar Status
          </button>
          <button
            className="btn btn-danger"
            onClick={() => setShowEscalonamentoModal(true)}
          >
            Escalonar
          </button>
          <button
            className="btn btn-info"
            onClick={() => setShowComunicacaoModal(true)}
          >
            Comunicar
          </button>
        </div>
      </div>

      <div className="nc-tabs">
        <div
          className={`tab ${activeTab === "detalhes" ? "active" : ""}`}
          onClick={() => setActiveTab("detalhes")}
        >
          Detalhes
        </div>
        <div
          className={`tab ${activeTab === "historico" ? "active" : ""}`}
          onClick={() => setActiveTab("historico")}
        >
          Histórico
        </div>
        <div
          className={`tab ${activeTab === "comentarios" ? "active" : ""}`}
          onClick={() => setActiveTab("comentarios")}
        >
          Comentários
        </div>
        <div
          className={`tab ${activeTab === "comunicacoes" ? "active" : ""}`}
          onClick={() => setActiveTab("comunicacoes")}
        >
          Comunicações
        </div>
      </div>

      {/* Conteúdo da tab de Detalhes */}
      {activeTab === "detalhes" && (
        <div className="nc-detail-content">
          <div className="nc-form">
            <div className="form-section">
              <h2>Informações Gerais</h2>

              <div className="form-row">
                <div className="form-group">
                  <label>Título</label>
                  <p>{nc.resposta?.pergunta?.texto || "N/A"}</p>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Status</label>
                  <div>{getStatusBadge(nc.status)}</div>
                </div>
                <div className="form-group">
                  <label>Prioridade</label>
                  <select
                    name="prioridade"
                    value={editForm.prioridade}
                    onChange={handleInputChange}
                  >
                    <option value="BAIXA">Baixa</option>
                    <option value="MEDIA">Média</option>
                    <option value="ALTA">Alta</option>
                    <option value="CRITICA">Crítica</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Responsável</label>
                  <select
                    name="responsavel"
                    value={editForm.responsavel}
                    onChange={handleInputChange}
                  >
                    <option value="">Selecione um responsável</option>
                    {usuarios.map((user) => (
                      <option key={user.id} value={user.nome}>
                        {user.nome}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Prazo de Resolução</label>
                  <input
                    type="date"
                    name="prazoResolucao"
                    value={editForm.prazoResolucao}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group full-width">
                  <label>Descrição</label>
                  <textarea
                    name="descricao"
                    value={editForm.descricao}
                    onChange={handleInputChange}
                    rows={4}
                  ></textarea>
                </div>
              </div>
            </div>

            <div className="form-section">
              <h2>Plano de Ação</h2>

              <div className="form-row">
                <div className="form-group full-width">
                  <label>Ação Corretiva</label>
                  <textarea
                    name="acaoCorretiva"
                    value={editForm.acaoCorretiva}
                    onChange={handleInputChange}
                    rows={3}
                    placeholder="Descreva a ação corretiva a ser executada..."
                  ></textarea>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group full-width">
                  <label>Plano de Ação</label>
                  <textarea
                    name="planoAcao"
                    value={editForm.planoAcao}
                    onChange={handleInputChange}
                    rows={5}
                    placeholder="Descreva o plano de ação detalhado..."
                  ></textarea>
                </div>
              </div>
            </div>

            <div className="form-section">
              <h2>Datas</h2>

              <div className="form-row">
                <div className="form-group">
                  <label>Data de Criação</label>
                  <p>{formatarData(nc.createdAt)}</p>
                </div>
                <div className="form-group">
                  <label>Última Atualização</label>
                  <p>{formatarData(nc.updatedAt)}</p>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Prazo de Resolução</label>
                  <p
                    className={
                      nc.prazoResolucao &&
                      new Date(nc.prazoResolucao) < new Date()
                        ? "prazo-vencido"
                        : ""
                    }
                  >
                    {formatarData(nc.prazoResolucao)}
                  </p>
                </div>
                <div className="form-group">
                  <label>Data de Resolução</label>
                  <p>{formatarData(nc.dataResolucao)}</p>
                </div>
              </div>
            </div>

            {nc.escalonada && (
              <div className="form-section escalonamento-info">
                <h2>Informações de Escalonamento</h2>

                <div className="form-row">
                  <div className="form-group">
                    <label>Escalonada em</label>
                    <p>{formatarData(nc.dataEscalacao)}</p>
                  </div>
                  <div className="form-group">
                    <label>Nível de Escalonamento</label>
                    <p>Nível {nc.nivelEscalacao}</p>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Responsável pelo Escalonamento</label>
                    <p>{nc.responsavelEscalacao || "N/A"}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="form-actions">
              <button
                className="btn btn-primary"
                onClick={salvarAlteracoes}
                disabled={loading}
              >
                {loading ? "Salvando..." : "Salvar Alterações"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Conteúdo da tab de Histórico */}
      {activeTab === "historico" && (
        <div className="nc-detail-content">
          <div className="historico-container">
            <h2>Histórico de Alterações</h2>

            {historico.length === 0 ? (
              <p className="empty-state">Nenhum histórico registrado.</p>
            ) : (
              <div className="timeline">
                {historico.map((item, index) => (
                  <div key={index} className="timeline-item">
                    <div className="timeline-marker"></div>
                    <div className="timeline-content">
                      <div className="timeline-header">
                        <span className="timeline-date">
                          {formatarData(item.dataAcao)}
                        </span>
                        <span className="timeline-user">{item.usuario}</span>
                      </div>
                      <div className="timeline-action">{item.acao}</div>
                      {item.detalhes && (
                        <div className="timeline-details">{item.detalhes}</div>
                      )}
                      {item.statusAnterior && item.statusNovo && (
                        <div className="timeline-status-change">
                          <span>
                            Alterado de {getStatusBadge(item.statusAnterior)}
                          </span>
                          <span> para {getStatusBadge(item.statusNovo)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Conteúdo da tab de Comentários */}
      {activeTab === "comentarios" && (
        <div className="nc-detail-content">
          <div className="comentarios-container">
            <h2>Comentários</h2>

            <div className="comentario-form">
              <textarea
                value={novoComentario}
                onChange={(e) => setNovoComentario(e.target.value)}
                placeholder="Adicione um comentário..."
                rows={3}
              ></textarea>
              <button
                className="btn btn-primary"
                onClick={enviarComentario}
                disabled={!novoComentario.trim() || loading}
              >
                Adicionar Comentário
              </button>
            </div>

            {comentarios.length === 0 ? (
              <p className="empty-state">Nenhum comentário registrado.</p>
            ) : (
              <div className="comentarios-list">
                {comentarios.map((comentario, index) => (
                  <div key={index} className="comentario-item">
                    <div className="comentario-header">
                      <span className="comentario-usuario">
                        {comentario.usuario}
                      </span>
                      <span className="comentario-data">
                        {formatarData(comentario.dataAcao)}
                      </span>
                    </div>
                    <div className="comentario-texto">
                      {comentario.detalhes}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Conteúdo da tab de Comunicações */}
      {activeTab === "comunicacoes" && (
        <div className="nc-detail-content">
          <div className="comunicacoes-container">
            <h2>Registro de Comunicações</h2>

            <button
              className="btn btn-primary add-comunicacao"
              onClick={() => setShowComunicacaoModal(true)}
            >
              Nova Comunicação
            </button>

            {comunicacoes.length === 0 ? (
              <p className="empty-state">Nenhuma comunicação registrada.</p>
            ) : (
              <div className="comunicacoes-list">
                {comunicacoes.map((comunicacao, index) => (
                  <div key={index} className="comunicacao-item">
                    <div className="comunicacao-header">
                      <div className="comunicacao-tipo">
                        {comunicacao.tipoEnvio}
                      </div>
                      <div className="comunicacao-status">
                        {comunicacao.enviado ? (
                          <span className="enviado">
                            Enviada em {formatarData(comunicacao.dataEnvio)}
                          </span>
                        ) : (
                          <span className="pendente">Pendente</span>
                        )}
                      </div>
                    </div>
                    <div className="comunicacao-info">
                      <div className="comunicacao-para">
                        <strong>Para:</strong> {comunicacao.destinatario}
                      </div>
                      <div className="comunicacao-assunto">
                        <strong>Assunto:</strong> {comunicacao.assunto}
                      </div>
                    </div>
                    <div className="comunicacao-mensagem">
                      {comunicacao.mensagem}
                    </div>
                    {comunicacao.erroEnvio && (
                      <div className="comunicacao-erro">
                        <strong>Erro:</strong> {comunicacao.erroEnvio}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal de Mudança de Status */}
      {showStatusModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>Alterar Status</h2>
              <button
                className="btn-close"
                onClick={() => setShowStatusModal(false)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <p>Status atual: {getStatusBadge(nc.status)}</p>
              <p>Selecione o novo status:</p>

              <div className="status-options">
                {proximosStatusDisponiveis().map((status) => (
                  <button
                    key={status}
                    className="btn status-option"
                    onClick={() => atualizarStatus(status)}
                  >
                    {getStatusBadge(status)}
                  </button>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setShowStatusModal(false)}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Escalonamento */}
      {showEscalonamentoModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>Escalonar Não Conformidade</h2>
              <button
                className="btn-close"
                onClick={() => setShowEscalonamentoModal(false)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>
                  Novo Responsável <span className="required">*</span>
                </label>
                <select
                  name="novoResponsavel"
                  value={escalonamentoForm.novoResponsavel}
                  onChange={handleEscalonamentoChange}
                  required
                >
                  <option value="">Selecione um responsável</option>
                  {usuarios.map((user) => (
                    <option key={user.id} value={user.nome}>
                      {user.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>
                  Motivo do Escalonamento <span className="required">*</span>
                </label>
                <textarea
                  name="motivo"
                  value={escalonamentoForm.motivo}
                  onChange={handleEscalonamentoChange}
                  rows={4}
                  placeholder="Explique o motivo do escalonamento..."
                  required
                ></textarea>
              </div>

              <div className="form-group">
                <label>Nível de Escalonamento</label>
                <input
                  type="number"
                  name="nivelEscalacao"
                  value={escalonamentoForm.nivelEscalacao}
                  onChange={handleEscalonamentoChange}
                  min="1"
                  placeholder="Nível de escalonamento (ex: 1, 2, 3...)"
                />
              </div>

              <div className="form-group">
                <label>Prioridade</label>
                <select
                  name="prioridade"
                  value={escalonamentoForm.prioridade}
                  onChange={handleEscalonamentoChange}
                >
                  <option value="">Manter atual</option>
                  <option value="BAIXA">Baixa</option>
                  <option value="MEDIA">Média</option>
                  <option value="ALTA">Alta</option>
                  <option value="CRITICA">Crítica</option>
                </select>
              </div>

              <div className="form-group">
                <label>Novo Prazo</label>
                <input
                  type="date"
                  name="prazoNovo"
                  value={escalonamentoForm.prazoNovo}
                  onChange={handleEscalonamentoChange}
                />
              </div>

              <div className="form-group">
                <label>Ação Corretiva</label>
                <textarea
                  name="acaoCorretiva"
                  value={escalonamentoForm.acaoCorretiva}
                  onChange={handleEscalonamentoChange}
                  rows={3}
                  placeholder="Descreva a ação corretiva necessária..."
                ></textarea>
              </div>

              <div className="form-group">
                <label>Plano de Ação</label>
                <textarea
                  name="planoAcao"
                  value={escalonamentoForm.planoAcao}
                  onChange={handleEscalonamentoChange}
                  rows={3}
                  placeholder="Descreva o plano de ação..."
                ></textarea>
              </div>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setShowEscalonamentoModal(false)}
              >
                Cancelar
              </button>
              <button className="btn btn-danger" onClick={enviarEscalonamento}>
                Escalonar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Comunicação */}
      {showComunicacaoModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>Enviar Comunicação</h2>
              <button
                className="btn-close"
                onClick={() => setShowComunicacaoModal(false)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Destinatário</label>
                <select
                  name="destinatario"
                  value={comunicacaoForm.destinatario}
                  onChange={handleComunicacaoChange}
                  required
                >
                  <option value="">Selecione um destinatário</option>
                  <option value={nc.responsavel}>
                    {nc.responsavel} (Responsável)
                  </option>
                  {usuarios.map((user) => (
                    <option key={user.id} value={user.nome}>
                      {user.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Tipo de Envio</label>
                <select
                  name="tipoEnvio"
                  value={comunicacaoForm.tipoEnvio}
                  onChange={handleComunicacaoChange}
                >
                  <option value="EMAIL">Email</option>
                </select>
              </div>

              <div className="form-group">
                <label>Assunto</label>
                <input
                  type="text"
                  name="assunto"
                  value={comunicacaoForm.assunto}
                  onChange={handleComunicacaoChange}
                  placeholder="Assunto da comunicação"
                  required
                />
              </div>

              <div className="form-group">
                <label>Mensagem</label>
                <textarea
                  name="mensagem"
                  value={comunicacaoForm.mensagem}
                  onChange={handleComunicacaoChange}
                  rows={5}
                  placeholder="Digite a mensagem..."
                  required
                ></textarea>
              </div>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setShowComunicacaoModal(false)}
              >
                Cancelar
              </button>
              <button className="btn btn-primary" onClick={enviarComunicacao}>
                Enviar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NaoConformidadeDetailView;
