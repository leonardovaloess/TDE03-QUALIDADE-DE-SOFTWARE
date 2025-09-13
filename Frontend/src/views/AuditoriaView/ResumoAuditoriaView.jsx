import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import auditoriaService from "../../service/auditoriaService";
import "./AuditoriaView.scss";

const ResumoAuditoriaView = () => {
  const [auditoria, setAuditoria] = useState(null);
  const [resumo, setResumo] = useState(null);
  const [respostas, setRespostas] = useState([]);
  const [naoConformidades, setNaoConformidades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    carregarDados();
  }, [id]);

  const carregarDados = async () => {
    try {
      setLoading(true);
      setError("");

      const [auditoriaResponse, respostasResponse, naoConformidadesResponse] =
        await Promise.all([
          auditoriaService.buscarAuditoria(id),
          auditoriaService.listarRespostasAuditoria(id),
          auditoriaService.listarNaoConformidades(id),
        ]);

      const auditoriaData = auditoriaResponse.data;
      const respostasData = respostasResponse.data;

      setAuditoria(auditoriaData);
      setRespostas(respostasData);
      setNaoConformidades(naoConformidadesResponse.data);

      // Calcular resumo
      const totalPerguntas = respostasData.length;
      const conformes = respostasData.filter(
        (r) => r.tipoResposta.codigo === "SIM"
      ).length;
      const naoConformes = respostasData.filter(
        (r) => r.tipoResposta.codigo === "NAO"
      ).length;
      const naoAplicaveis = respostasData.filter(
        (r) => r.tipoResposta.codigo === "NA"
      ).length;

      // Cálculo de aderência: apenas conformes sobre aplicáveis (total - N.A.)
      const aplicaveis = totalPerguntas - naoAplicaveis;
      const percentualAderencia =
        aplicaveis > 0 ? (conformes / aplicaveis) * 100 : 0;

      setResumo({
        totalPerguntas,
        conformes,
        naoConformes,
        naoAplicaveis,
        aplicaveis,
        percentualAderencia,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getCorAderencia = (percentual) => {
    if (percentual >= 90) return "excelente";
    if (percentual >= 80) return "bom";
    if (percentual >= 70) return "regular";
    return "ruim";
  };

  const exportarRelatorio = () => {
    // Implementar exportação do relatório
    console.log("Exportar relatório");
  };

  if (loading) {
    return (
      <div className="auditoria-view">
        <div className="loading">Carregando resumo...</div>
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
            <h1>Resumo da Auditoria</h1>
          </div>
        </div>
        <div className="error-message">{error}</div>
      </div>
    );
  }

  if (auditoria?.status !== "CONCLUIDA") {
    return (
      <div className="auditoria-view">
        <div className="auditoria-header">
          <div className="header-left">
            <button
              onClick={() => navigate(`/auditorias/${id}/visualizar`)}
              className="btn btn-outline btn-back"
              title="Voltar à Visualização"
            >
              ← Visualizar
            </button>
            <h1>Resumo da Auditoria</h1>
          </div>
        </div>
        <div className="warning-message">
          Esta auditoria ainda não foi concluída. O resumo só fica disponível
          após a finalização.
        </div>
      </div>
    );
  }

  return (
    <div className="auditoria-view resumo-view">
      <div className="auditoria-header">
        <div className="header-left">
          <button
            onClick={() => navigate(`/auditorias/${id}/visualizar`)}
            className="btn btn-outline btn-back"
            title="Voltar à Visualização"
          >
            ← Visualizar
          </button>
          <h1>Resumo da Auditoria</h1>
        </div>
        <div className="header-actions">
          <button onClick={exportarRelatorio} className="btn btn-outline">
            📄 Exportar Relatório
          </button>
        </div>
      </div>

      <div className="resumo-container">
        {/* Card principal com informações da auditoria */}
        <div className="resumo-card auditoria-info">
          <h2>{auditoria.nome}</h2>
          <div className="auditoria-meta">
            <div className="meta-item">
              <span className="meta-label">Período:</span>
              <span>
                {auditoriaService.formatarData(auditoria.dataInicio)} -{" "}
                {auditoriaService.formatarData(auditoria.dataFim)}
              </span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Responsável:</span>
              <span>{auditoria.usuario.nome}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Checklist:</span>
              <span>{auditoria.checklist.nome}</span>
            </div>
          </div>
        </div>

        {/* Card de aderência */}
        <div className="resumo-card aderencia-card">
          <div className="aderencia-principal">
            <div
              className={`aderencia-percentual ${getCorAderencia(
                resumo.percentualAderencia
              )}`}
            >
              {resumo.percentualAderencia.toFixed(1)}%
            </div>
            <div className="aderencia-label">Índice de Aderência</div>
          </div>
          <div className="aderencia-calculo">
            <small>
              {resumo.conformes} conformes de {resumo.aplicaveis} questões
              aplicáveis
              {resumo.naoAplicaveis > 0 &&
                ` (${resumo.naoAplicaveis} N.A. excluídas)`}
            </small>
          </div>
        </div>

        {/* Cards de estatísticas */}
        <div className="stats-grid">
          <div className="stat-card total">
            <div className="stat-numero">{resumo.totalPerguntas}</div>
            <div className="stat-label">Total de Perguntas</div>
          </div>
          <div className="stat-card conformes">
            <div className="stat-numero">{resumo.conformes}</div>
            <div className="stat-label">Conformes</div>
            <div className="stat-percentual">
              {((resumo.conformes / resumo.totalPerguntas) * 100).toFixed(1)}%
            </div>
          </div>
          <div className="stat-card nao-conformes">
            <div className="stat-numero">{resumo.naoConformes}</div>
            <div className="stat-label">Não Conformes</div>
            <div className="stat-percentual">
              {((resumo.naoConformes / resumo.totalPerguntas) * 100).toFixed(1)}
              %
            </div>
          </div>
          <div className="stat-card nao-aplicaveis">
            <div className="stat-numero">{resumo.naoAplicaveis}</div>
            <div className="stat-label">N.A.</div>
            <div className="stat-percentual">
              {((resumo.naoAplicaveis / resumo.totalPerguntas) * 100).toFixed(
                1
              )}
              %
            </div>
          </div>
        </div>

        {/* Não conformidades */}
        {naoConformidades.length > 0 && (
          <div className="resumo-card nao-conformidades-card">
            <h3>Não Conformidades Identificadas ({naoConformidades.length})</h3>
            <div className="nao-conformidades-lista">
              {naoConformidades.map((nc, index) => (
                <div key={nc.id} className="nao-conformidade-item">
                  <div className="nc-header">
                    <span className="nc-numero">#{index + 1}</span>
                    <span className="nc-pergunta">
                      {nc.resposta.pergunta.texto}
                    </span>
                  </div>
                  <div className="nc-descricao">{nc.descricao}</div>
                  {nc.resposta.observacao && (
                    <div className="nc-observacao">
                      <strong>Observação:</strong> {nc.resposta.observacao}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Detalhamento das respostas */}
        <div className="resumo-card respostas-detalhes">
          <h3>Detalhamento das Respostas</h3>
          <div className="respostas-lista">
            {respostas.map((resposta, index) => (
              <div key={resposta.id} className="resposta-item">
                <div className="resposta-header">
                  <span className="resposta-numero">{index + 1}.</span>
                  <span className="resposta-pergunta">
                    {resposta.pergunta.texto}
                  </span>
                  <span
                    className={`resposta-tipo ${resposta.tipoResposta.codigo.toLowerCase()}`}
                  >
                    {resposta.tipoResposta.nome}
                  </span>
                </div>
                {resposta.observacao && (
                  <div className="resposta-observacao">
                    <strong>Observação:</strong> {resposta.observacao}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Observações finais */}
        {auditoria.observacoes && (
          <div className="resumo-card observacoes-finais">
            <h3>Observações Finais</h3>
            <p>{auditoria.observacoes}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumoAuditoriaView;
