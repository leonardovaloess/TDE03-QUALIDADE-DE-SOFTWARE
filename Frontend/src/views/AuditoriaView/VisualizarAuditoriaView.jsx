import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import auditoriaService from "../../service/auditoriaService";
import "./AuditoriaView.scss";

const VisualizarAuditoriaView = () => {
  const [auditoria, setAuditoria] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    carregarAuditoria();
  }, [id]);

  const carregarAuditoria = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await auditoriaService.buscarAuditoria(id);
      setAuditoria(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="auditoria-view">
        <div className="loading">Carregando auditoria...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="auditoria-view">
        <div className="auditoria-header">
          <div className="header-left">
            <button
              onClick={() => navigate("/auditorias")}
              className="btn btn-outline btn-back"
              title="Voltar às Auditorias"
            >
              ← Auditorias
            </button>
            <h1>Visualizar Auditoria</h1>
          </div>
        </div>
        <div className="error-message">{error}</div>
      </div>
    );
  }

  return (
    <div className="auditoria-view">
      <div className="auditoria-header">
        <div className="header-left">
          <button
            onClick={() => navigate("/auditorias")}
            className="btn btn-outline btn-back"
            title="Voltar às Auditorias"
          >
            ← Auditorias
          </button>
          <h1>Visualizar Auditoria</h1>
        </div>
        <div className="header-actions">
          {auditoria.status === "EM_ANDAMENTO" && (
            <>
              <button
                onClick={() => navigate(`/auditorias/${auditoria.id}/executar`)}
                className="btn btn-primary"
              >
                Executar Auditoria
              </button>
            </>
          )}
          {auditoria.status === "CONCLUIDA" && (
            <button
              onClick={() => navigate(`/auditorias/${auditoria.id}/resumo`)}
              className="btn btn-outline"
            >
              Ver Resumo
            </button>
          )}
        </div>
      </div>

      <div className="auditoria-details">
        <div className="detail-card">
          <h2>Informações Gerais</h2>
          <div className="detail-grid">
            <div className="detail-item">
              <label>Nome:</label>
              <span>{auditoria.nome}</span>
            </div>
            <div className="detail-item">
              <label>Status:</label>
              <span
                className={`status-badge status-${auditoriaService.getCorStatus(
                  auditoria.status
                )}`}
              >
                {auditoriaService.formatarStatus(auditoria.status)}
              </span>
            </div>
            <div className="detail-item">
              <label>Data de Início:</label>
              <span>{auditoriaService.formatarData(auditoria.dataInicio)}</span>
            </div>
            <div className="detail-item">
              <label>Data de Fim:</label>
              <span>{auditoriaService.formatarData(auditoria.dataFim)}</span>
            </div>
            <div className="detail-item">
              <label>Responsável:</label>
              <span>
                {auditoria.usuario.nome} ({auditoria.usuario.email})
              </span>
            </div>
            <div className="detail-item">
              <label>Checklist:</label>
              <span>{auditoria.checklist.nome}</span>
            </div>
            {auditoria.percentualAderencia !== null && (
              <div className="detail-item">
                <label>Aderência:</label>
                <span className="percentual-aderencia">
                  {auditoria.percentualAderencia.toFixed(1)}%
                </span>
              </div>
            )}
          </div>

          {auditoria.observacoes && (
            <div className="detail-item full-width">
              <label>Observações:</label>
              <p className="observacoes">{auditoria.observacoes}</p>
            </div>
          )}
        </div>

        {auditoria.status === "CONCLUIDA" && (
          <div className="detail-card">
            <h2>Estatísticas</h2>
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-number">
                  {auditoria.totalPerguntas || 0}
                </div>
                <div className="stat-label">Total de Perguntas</div>
              </div>
              <div className="stat-item conformes">
                <div className="stat-number">
                  {auditoria.respostasConformes || 0}
                </div>
                <div className="stat-label">Respostas Conformes</div>
              </div>
              <div className="stat-item nao-conformes">
                <div className="stat-number">
                  {auditoria.respostasNaoConformes || 0}
                </div>
                <div className="stat-label">Não Conformes</div>
              </div>
              <div className="stat-item na">
                <div className="stat-number">{auditoria.respostasNA || 0}</div>
                <div className="stat-label">N.A.</div>
              </div>
            </div>
          </div>
        )}

        <div className="detail-card">
          <h2>Checklist Associado</h2>
          <div className="checklist-info">
            <h3>{auditoria.checklist.nome}</h3>
            {auditoria.checklist.descricao && (
              <p>{auditoria.checklist.descricao}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisualizarAuditoriaView;
