import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { naoConformidadeService } from "../../service/naoConformidadeService";
import auditoriaService from "../../service/auditoriaService";
import "./NaoConformidadeListView.scss";

const NaoConformidadeListView = () => {
  const navigate = useNavigate();
  const { auditoriaId } = useParams();

  const [naoConformidades, setNaoConformidades] = useState([]);
  const [auditoria, setAuditoria] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [filtros, setFiltros] = useState({
    status: "todos",
    prioridade: "todas",
    responsavel: "",
    dataInicio: "",
    dataFim: "",
  });

  const [paginacao, setPaginacao] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  useEffect(() => {
    carregarDados();
  }, [auditoriaId, paginacao.page, filtros]);

  const carregarDados = async () => {
    try {
      setLoading(true);
      setError(null);

      // Carregar dados da auditoria
      const auditoriaData = await auditoriaService.buscarAuditoria(auditoriaId);
      setAuditoria(auditoriaData.data);

      // Carregar não conformidades
      const params = {
        auditoriaId,
        page: paginacao.page,
        limit: paginacao.limit,
        ...filtros,
      };

      const response = await naoConformidadeService.listar(params);
      setNaoConformidades(response.data || []);
      setPaginacao((prev) => ({
        ...prev,
        total: response.pagination?.total || 0,
        totalPages: response.pagination?.totalPages || 0,
      }));
    } catch (err) {
      console.error("Erro ao carregar dados:", err);
      setError("Erro ao carregar dados. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const atualizarFiltro = (campo, valor) => {
    setFiltros((prev) => ({
      ...prev,
      [campo]: valor,
    }));
    setPaginacao((prev) => ({
      ...prev,
      page: 1,
    }));
  };

  const limparFiltros = () => {
    setFiltros({
      status: "todos",
      prioridade: "todas",
      responsavel: "",
      dataInicio: "",
      dataFim: "",
    });
    setPaginacao((prev) => ({
      ...prev,
      page: 1,
    }));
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
    return new Date(data).toLocaleDateString("pt-BR");
  };

  const navegarParaDetalhes = (ncId) => {
    navigate(`/nao-conformidades/${ncId}`);
  };

  const criarNovaNC = () => {
    navigate(`/nao-conformidades/nova/${auditoriaId}`);
  };

  const mudarPagina = (novaPagina) => {
    setPaginacao((prev) => ({
      ...prev,
      page: novaPagina,
    }));
  };

  if (loading) {
    return (
      <div className="nc-list-view">
        <div className="loading">Carregando não conformidades...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="nc-list-view">
        <div className="error-message">{error}</div>
      </div>
    );
  }

  return (
    <div className="nc-list-view">
      <div className="nc-header">
        <div className="header-left">
          <button
            className="btn btn-secondary btn-back"
            onClick={() => navigate("/nao-conformidades")}
          >
            ← Voltar à Seleção
          </button>
          <div className="header-info">
            <h1>Não Conformidades</h1>
            {auditoria && (
              <p className="auditoria-info">
                Auditoria: {auditoria.nome} - {auditoria.tipo}
              </p>
            )}
          </div>
        </div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={criarNovaNC}>
            + Nova Não Conformidade
          </button>
        </div>
      </div>

      <div className="nc-filters">
        <div className="filter-row">
          <div className="filter-group">
            <label>Status:</label>
            <select
              value={filtros.status}
              onChange={(e) => atualizarFiltro("status", e.target.value)}
            >
              <option value="todos">Todos</option>
              <option value="ABERTA">Aberta</option>
              <option value="EM_ANALISE">Em Análise</option>
              <option value="EM_CORRECAO">Em Correção</option>
              <option value="VERIFICADA">Verificada</option>
              <option value="FECHADA">Fechada</option>
              <option value="CANCELADA">Cancelada</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Prioridade:</label>
            <select
              value={filtros.prioridade}
              onChange={(e) => atualizarFiltro("prioridade", e.target.value)}
            >
              <option value="todas">Todas</option>
              <option value="BAIXA">Baixa</option>
              <option value="MEDIA">Média</option>
              <option value="ALTA">Alta</option>
              <option value="CRITICA">Crítica</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Responsável:</label>
            <input
              type="text"
              value={filtros.responsavel}
              onChange={(e) => atualizarFiltro("responsavel", e.target.value)}
              placeholder="Nome do responsável"
            />
          </div>

          <div className="filter-group">
            <label>Data Início:</label>
            <input
              type="date"
              value={filtros.dataInicio}
              onChange={(e) => atualizarFiltro("dataInicio", e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label>Data Fim:</label>
            <input
              type="date"
              value={filtros.dataFim}
              onChange={(e) => atualizarFiltro("dataFim", e.target.value)}
            />
          </div>

          <button
            className="btn btn-secondary btn-clear"
            onClick={limparFiltros}
          >
            Limpar Filtros
          </button>
        </div>
      </div>

      <div className="nc-content">
        {naoConformidades.length === 0 ? (
          <div className="empty-state">
            <h3>Nenhuma não conformidade encontrada</h3>
            <p>
              {filtros.status !== "todos" ||
              filtros.prioridade !== "todas" ||
              filtros.responsavel ||
              filtros.dataInicio ||
              filtros.dataFim
                ? "Tente ajustar os filtros para ver mais resultados."
                : "Esta auditoria ainda não possui não conformidades cadastradas."}
            </p>
            <button className="btn btn-primary" onClick={criarNovaNC}>
              Criar Primeira Não Conformidade
            </button>
          </div>
        ) : (
          <>
            <div className="nc-table-container">
              <table className="nc-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Título</th>
                    <th>Status</th>
                    <th>Prioridade</th>
                    <th>Responsável</th>
                    <th>Data Criação</th>
                    <th>Data Prazo</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {naoConformidades.map((nc) => (
                    <tr key={nc.id} className="nc-row">
                      <td>#{nc.id}</td>
                      <td>
                        <div className="nc-title">
                          <span className="title-text">
                            {nc.resposta?.pergunta?.texto ||
                              "Título não disponível"}
                          </span>
                          {nc.descricao && (
                            <span className="title-description">
                              {nc.descricao.substring(0, 100)}
                              {nc.descricao.length > 100 && "..."}
                            </span>
                          )}
                        </div>
                      </td>
                      <td>{getStatusBadge(nc.status)}</td>
                      <td>{getPrioridadeBadge(nc.prioridade)}</td>
                      <td>
                        <div className="responsavel-info">
                          <span className="responsavel-nome">
                            {nc.responsavel || "Não atribuído"}
                          </span>
                        </div>
                      </td>
                      <td>{formatarData(nc.createdAt)}</td>
                      <td>
                        <span
                          className={`data-prazo ${
                            nc.prazoResolucao &&
                            new Date(nc.prazoResolucao) < new Date()
                              ? "prazo-vencido"
                              : ""
                          }`}
                        >
                          {formatarData(nc.prazoResolucao)}
                        </span>
                      </td>
                      <td>
                        <div className="nc-actions">
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => navegarParaDetalhes(nc.id)}
                          >
                            Detalhes
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {paginacao.totalPages > 1 && (
              <div className="pagination">
                <button
                  className="btn btn-pagination"
                  disabled={paginacao.page === 1}
                  onClick={() => mudarPagina(paginacao.page - 1)}
                >
                  Anterior
                </button>

                <div className="page-info">
                  <span>
                    Página {paginacao.page} de {paginacao.totalPages}
                  </span>
                  <span className="total-results">
                    Total: {paginacao.total} não conformidades
                  </span>
                </div>

                <button
                  className="btn btn-pagination"
                  disabled={paginacao.page >= paginacao.totalPages}
                  onClick={() => mudarPagina(paginacao.page + 1)}
                >
                  Próxima
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default NaoConformidadeListView;
