import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import auditoriaService from "../../service/auditoriaService";
import "./AuditoriaView.scss";

const AuditoriaView = () => {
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

      setAuditorias(response.data);
      setPaginacao((prev) => ({
        ...prev,
        total: response.pagination.total,
        totalPages: response.pagination.totalPages,
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleExcluir = async (id) => {
    if (!window.confirm("Tem certeza que deseja excluir esta auditoria?")) {
      return;
    }

    try {
      await auditoriaService.excluirAuditoria(id);
      await carregarAuditorias();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleFinalizar = async (id) => {
    if (!window.confirm("Tem certeza que deseja finalizar esta auditoria?")) {
      return;
    }

    try {
      await auditoriaService.finalizarAuditoria(id);
      await carregarAuditorias();
    } catch (err) {
      setError(err.message);
    }
  };

  const renderStatusBadge = (status) => {
    const cor = auditoriaService.getCorStatus(status);
    const texto = auditoriaService.formatarStatus(status);

    return <span className={`status-badge status-${cor}`}>{texto}</span>;
  };

  const renderPaginacao = () => {
    if (paginacao.totalPages <= 1) return null;

    return (
      <div className="paginacao">
        <button
          onClick={() =>
            setPaginacao((prev) => ({ ...prev, page: prev.page - 1 }))
          }
          disabled={paginacao.page <= 1}
          className="btn btn-outline"
        >
          Anterior
        </button>

        <span className="paginacao-info">
          Página {paginacao.page} de {paginacao.totalPages} ({paginacao.total}{" "}
          total)
        </span>

        <button
          onClick={() =>
            setPaginacao((prev) => ({ ...prev, page: prev.page + 1 }))
          }
          disabled={paginacao.page >= paginacao.totalPages}
          className="btn btn-outline"
        >
          Próxima
        </button>
      </div>
    );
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
            onClick={() => navigate("/dashboard")}
            className="btn btn-outline btn-back"
            title="Voltar ao Dashboard"
          >
            ← Dashboard
          </button>
          <h1>Auditorias</h1>
        </div>
        <button
          onClick={() => navigate("/auditorias/nova")}
          className="btn btn-primary"
        >
          Nova Auditoria
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="filtros">
        <div className="filtro-grupo">
          <label htmlFor="status">Filtrar por Status:</label>
          <select
            id="status"
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
            className="select"
          >
            <option value="">Todos</option>
            <option value="EM_ANDAMENTO">Em Andamento</option>
            <option value="CONCLUIDA">Concluída</option>
            <option value="CANCELADA">Cancelada</option>
          </select>
        </div>
      </div>

      <div className="auditorias-table-container">
        {auditorias.length === 0 ? (
          <div className="empty-state">
            <p>Nenhuma auditoria encontrada.</p>
            <button
              onClick={() => navigate("/auditorias/nova")}
              className="btn btn-primary"
            >
              Criar primeira auditoria
            </button>
          </div>
        ) : (
          <table className="auditorias-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Checklist</th>
                <th>Responsável</th>
                <th>Status</th>
                <th>Data Início</th>
                <th>Data Fim</th>
                <th>Aderência</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {auditorias.map((auditoria) => (
                <tr key={auditoria.id}>
                  <td>
                    <div className="auditoria-nome">
                      <strong>{auditoria.nome}</strong>
                      {auditoria.observacoes && (
                        <small>{auditoria.observacoes}</small>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="checklist-info">
                      <span>{auditoria.checklist.nome}</span>
                    </div>
                  </td>
                  <td>{auditoria.usuario.nome}</td>
                  <td>{renderStatusBadge(auditoria.status)}</td>
                  <td>{auditoriaService.formatarData(auditoria.dataInicio)}</td>
                  <td>{auditoriaService.formatarData(auditoria.dataFim)}</td>
                  <td>
                    {auditoria.percentualAderencia !== null ? (
                      <span className="percentual-aderencia">
                        {auditoria.percentualAderencia.toFixed(1)}%
                      </span>
                    ) : (
                      <span className="percentual-pendente">-</span>
                    )}
                  </td>
                  <td>
                    <div className="acoes">
                      <button
                        onClick={() => navigate(`/auditorias/${auditoria.id}`)}
                        className="btn btn-sm btn-outline"
                        title="Visualizar"
                      >
                        Ver
                      </button>

                      {auditoria.status === "EM_ANDAMENTO" && (
                        <>
                          <button
                            onClick={() =>
                              navigate(`/auditorias/${auditoria.id}/editar`)
                            }
                            className="btn btn-sm btn-outline"
                            title="Editar"
                          >
                            Editar
                          </button>

                          <button
                            onClick={() =>
                              navigate(`/auditorias/${auditoria.id}/executar`)
                            }
                            className="btn btn-sm btn-success"
                            title="Executar Auditoria"
                          >
                            Executar
                          </button>
                        </>
                      )}

                      <button
                        onClick={() => handleExcluir(auditoria.id)}
                        className="btn btn-sm btn-danger"
                        title="Excluir"
                      >
                        Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {renderPaginacao()}
    </div>
  );
};

export default AuditoriaView;
