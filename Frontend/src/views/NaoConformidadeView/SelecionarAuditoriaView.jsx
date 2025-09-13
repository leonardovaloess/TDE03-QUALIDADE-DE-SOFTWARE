import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auditoriaService } from "../../service/auditoriaService";
import "./SelecionarAuditoriaView.scss";

const SelecionarAuditoriaView = () => {
  const [auditorias, setAuditorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("");
  const [paginacao, setPaginacao] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const navigate = useNavigate();

  useEffect(() => {
    carregarAuditorias();
  }, [paginacao.page, filtroStatus]);

  const carregarAuditorias = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await auditoriaService.listarAuditorias(
        paginacao.page,
        paginacao.limit,
        filtroStatus || null
      );

      // Filtrar apenas auditorias concluídas com não conformidades
      const auditoriasConcluidasComNCs = response.data.filter(
        (auditoria) =>
          auditoria.status === "CONCLUIDA" &&
          auditoria.respostasNaoConformes > 0
      );

      setAuditorias(auditoriasConcluidasComNCs);
      setPaginacao((prev) => ({
        ...prev,
        total: auditoriasConcluidasComNCs.length,
        totalPages: Math.ceil(auditoriasConcluidasComNCs.length / prev.limit),
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatarData = (data) => {
    if (!data) return "N/A";
    return new Date(data).toLocaleDateString("pt-BR");
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      RASCUNHO: { label: "Rascunho", class: "status-rascunho" },
      EXECUTANDO: { label: "Em Execução", class: "status-executando" },
      CONCLUIDA: { label: "Concluída", class: "status-concluida" },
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

  const navegarParaNaoConformidades = (auditoriaId) => {
    navigate(`/nao-conformidades/auditoria/${auditoriaId}`);
  };

  const mudarPagina = (novaPagina) => {
    setPaginacao((prev) => ({
      ...prev,
      page: novaPagina,
    }));
  };

  if (loading) {
    return (
      <div className="auditoria-view">
        <div className="loading">Carregando auditorias...</div>
      </div>
    );
  }

  return (
    <div className="auditoria-view">
      <div className="auditoria-header">
        <div className="header-left">
          <button
            className="btn btn-secondary btn-back"
            onClick={() => navigate("/dashboard")}
          >
            ← Voltar ao Dashboard
          </button>
          <h1>Não Conformidades - Selecionar Auditoria</h1>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="filtros">
        <div className="filtro-grupo">
          <label htmlFor="filtroStatus">Status:</label>
          <select
            id="filtroStatus"
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
            className="form-select"
          >
            <option value="">Todos os status</option>
            <option value="concluida">Concluída</option>
          </select>
        </div>
        <div className="filtro-info">
          <p>Mostrando apenas auditorias concluídas com não conformidades</p>
        </div>
      </div>

      {auditorias.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>Nenhuma auditoria encontrada</h3>
          <p>Não há auditorias concluídas com não conformidades para exibir.</p>
        </div>
      ) : (
        <div className="auditorias-container">
          <div className="auditorias-grid">
            {auditorias.map((auditoria) => (
              <div key={auditoria.id} className="auditoria-card">
                <div className="auditoria-card-header">
                  <h3>{auditoria.nome}</h3>
                  {getStatusBadge(auditoria.status)}
                </div>

                <div className="auditoria-card-body">
                  <div className="info-item">
                    <span className="label">Checklist:</span>
                    <span className="value">
                      {auditoria.checklist?.nome || "N/A"}
                    </span>
                  </div>

                  <div className="info-item">
                    <span className="label">Data de Conclusão:</span>
                    <span className="value">
                      {formatarData(auditoria.dataFim)}
                    </span>
                  </div>

                  <div className="info-item">
                    <span className="label">Aderência:</span>
                    <span className="value aderencia-valor">
                      {auditoria.percentualAderencia?.toFixed(1) || 0}%
                    </span>
                  </div>

                  <div className="info-item">
                    <span className="label">Não Conformidades:</span>
                    <span className="value nc-count">
                      {auditoria.respostasNaoConformes || 0}
                    </span>
                  </div>
                </div>

                <div className="auditoria-card-footer">
                  <button
                    className="btn btn-primary"
                    onClick={() => navegarParaNaoConformidades(auditoria.id)}
                  >
                    Ver Não Conformidades
                  </button>
                </div>
              </div>
            ))}
          </div>

          {paginacao.totalPages > 1 && (
            <div className="paginacao">
              <button
                className="btn btn-secondary"
                onClick={() => mudarPagina(paginacao.page - 1)}
                disabled={paginacao.page === 1}
              >
                Anterior
              </button>

              <div className="paginacao-info">
                Página {paginacao.page} de {paginacao.totalPages}
              </div>

              <button
                className="btn btn-secondary"
                onClick={() => mudarPagina(paginacao.page + 1)}
                disabled={paginacao.page === paginacao.totalPages}
              >
                Próximo
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SelecionarAuditoriaView;
