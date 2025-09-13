import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import auditoriaService from "../../service/auditoriaService";
import "./AuditoriaView.scss";

const ExecutarAuditoriaView = () => {
  const [auditoria, setAuditoria] = useState(null);
  const [perguntas, setPerguntas] = useState([]);
  const [respostas, setRespostas] = useState({});
  const [tiposResposta, setTiposResposta] = useState([]);
  const [perguntaAtual, setPerguntaAtual] = useState(0);
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [error, setError] = useState("");
  const [showConclusao, setShowConclusao] = useState(false);

  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    carregarDados();
  }, [id]);

  const carregarDados = async () => {
    try {
      setLoading(true);
      setError("");

      const [auditoriaResponse, tiposResponse] = await Promise.all([
        auditoriaService.buscarAuditoria(id),
        auditoriaService.listarTiposResposta(),
      ]);

      const auditoriaData = auditoriaResponse.data;
      setAuditoria(auditoriaData);
      setTiposResposta(tiposResponse.data);

      // Carregar perguntas do checklist
      const perguntasResponse = await auditoriaService.listarPerguntasChecklist(
        auditoriaData.checklistId
      );
      setPerguntas(perguntasResponse.data);

      // Carregar respostas existentes se houver
      const respostasResponse = await auditoriaService.listarRespostasAuditoria(
        id
      );
      const respostasMap = {};
      respostasResponse.data.forEach((resposta) => {
        respostasMap[resposta.perguntaId] = {
          tipoRespostaId: resposta.tipoRespostaId,
          observacao: resposta.observacao || "",
        };
      });
      setRespostas(respostasMap);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRespostaChange = (perguntaId, campo, valor) => {
    setRespostas((prev) => ({
      ...prev,
      [perguntaId]: {
        ...prev[perguntaId],
        [campo]: valor,
      },
    }));
  };

  const proximaPergunta = () => {
    if (perguntaAtual < perguntas.length - 1) {
      setPerguntaAtual(perguntaAtual + 1);
    }
  };

  const perguntaAnterior = () => {
    if (perguntaAtual > 0) {
      setPerguntaAtual(perguntaAtual - 1);
    }
  };

  const irParaPergunta = (indice) => {
    setPerguntaAtual(indice);
  };

  const salvarResposta = async (perguntaId) => {
    const resposta = respostas[perguntaId];
    if (!resposta || !resposta.tipoRespostaId) return;

    try {
      await auditoriaService.salvarResposta(id, {
        perguntaId: perguntaId,
        tipoRespostaId: parseInt(resposta.tipoRespostaId),
        observacao: resposta.observacao || "",
      });
    } catch (err) {
      console.error("Erro ao salvar resposta:", err);
    }
  };

  const finalizarAuditoria = async () => {
    try {
      setSalvando(true);
      setError("");

      // Salvar todas as respostas pendentes
      const promessasSalvar = Object.keys(respostas).map((perguntaId) =>
        salvarResposta(parseInt(perguntaId))
      );
      await Promise.all(promessasSalvar);

      // Finalizar auditoria
      await auditoriaService.finalizarAuditoria(id);

      navigate(`/auditorias/${id}/resumo`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSalvando(false);
    }
  };

  const calcularProgresso = () => {
    const respostasPreenchidas = Object.keys(respostas).filter(
      (perguntaId) => respostas[perguntaId]?.tipoRespostaId
    ).length;
    return (respostasPreenchidas / perguntas.length) * 100;
  };

  const todasPerguntasRespondidas = () => {
    return perguntas.every(
      (pergunta) => respostas[pergunta.id]?.tipoRespostaId
    );
  };

  if (loading) {
    return (
      <div className="auditoria-view">
        <div className="loading">Carregando auditoria...</div>
      </div>
    );
  }

  if (error && !auditoria) {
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
            <h1>Executar Auditoria</h1>
          </div>
        </div>
        <div className="error-message">{error}</div>
      </div>
    );
  }

  if (auditoria && auditoria.status !== "EM_ANDAMENTO") {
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
            <h1>Executar Auditoria</h1>
          </div>
        </div>
        <div className="warning-message">
          Esta auditoria não pode ser executada porque está no status "
          {auditoriaService.formatarStatus(auditoria.status)}". Apenas
          auditorias em andamento podem ser executadas.
        </div>
      </div>
    );
  }

  if (perguntas.length === 0) {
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
            <h1>Executar Auditoria</h1>
          </div>
        </div>
        <div className="warning-message">
          Este checklist não possui perguntas cadastradas.
        </div>
      </div>
    );
  }

  const pergunta = perguntas[perguntaAtual];
  const respostaPergunta = respostas[pergunta.id] || {};

  return (
    <div className="auditoria-view execucao-view">
      <div className="auditoria-header">
        <div className="header-left">
          <button
            onClick={() => navigate(`/auditorias/${id}/visualizar`)}
            className="btn btn-outline btn-back"
            title="Voltar à Visualização"
          >
            ← Visualizar
          </button>
          <h1>Executar Auditoria</h1>
        </div>
        <div className="progresso-info">
          <span>Progresso: {Math.round(calcularProgresso())}%</span>
          <div className="progresso-bar">
            <div
              className="progresso-fill"
              style={{ width: `${calcularProgresso()}%` }}
            ></div>
          </div>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="execucao-container">
        {/* Sidebar com lista de perguntas */}
        <div className="perguntas-sidebar">
          <h3>Perguntas ({perguntas.length})</h3>
          <div className="perguntas-lista">
            {perguntas.map((p, index) => (
              <div
                key={p.id}
                className={`pergunta-item ${
                  index === perguntaAtual ? "ativa" : ""
                } ${respostas[p.id]?.tipoRespostaId ? "respondida" : ""}`}
                onClick={() => irParaPergunta(index)}
              >
                <span className="pergunta-numero">{index + 1}</span>
                <span className="pergunta-texto">
                  {p.texto.substring(0, 50)}...
                </span>
                {respostas[p.id]?.tipoRespostaId && (
                  <span className="pergunta-status">✓</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Área principal da pergunta */}
        <div className="pergunta-principal">
          <div className="pergunta-header">
            <h2>
              Pergunta {perguntaAtual + 1} de {perguntas.length}
            </h2>
            <div className="pergunta-navegacao">
              <button
                onClick={perguntaAnterior}
                disabled={perguntaAtual === 0}
                className="btn btn-outline btn-small"
              >
                ← Anterior
              </button>
              <button
                onClick={proximaPergunta}
                disabled={perguntaAtual === perguntas.length - 1}
                className="btn btn-outline btn-small"
              >
                Próxima →
              </button>
            </div>
          </div>

          <div className="pergunta-conteudo">
            <div className="pergunta-texto">
              <h3>{pergunta.texto}</h3>
              {pergunta.descricao && (
                <p className="pergunta-descricao">{pergunta.descricao}</p>
              )}
            </div>

            <div className="resposta-opcoes">
              <h4>Resposta:</h4>
              <div className="opcoes-resposta">
                {tiposResposta.map((tipo) => (
                  <label key={tipo.id} className="opcao-resposta">
                    <input
                      type="radio"
                      name={`resposta-${pergunta.id}`}
                      value={tipo.id}
                      checked={
                        respostaPergunta.tipoRespostaId === tipo.id.toString()
                      }
                      onChange={(e) => {
                        handleRespostaChange(
                          pergunta.id,
                          "tipoRespostaId",
                          e.target.value
                        );
                        // Auto-salvar após 1 segundo
                        setTimeout(() => salvarResposta(pergunta.id), 1000);
                      }}
                    />
                    <span
                      className={`opcao-label opcao-${tipo.codigo.toLowerCase()}`}
                    >
                      {tipo.nome}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="observacao-area">
              <label htmlFor={`obs-${pergunta.id}`}>Observações:</label>
              <textarea
                id={`obs-${pergunta.id}`}
                value={respostaPergunta.observacao || ""}
                onChange={(e) =>
                  handleRespostaChange(
                    pergunta.id,
                    "observacao",
                    e.target.value
                  )
                }
                onBlur={() => salvarResposta(pergunta.id)}
                placeholder="Adicione observações sobre esta resposta..."
                rows="3"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Área de conclusão */}
      <div className="conclusao-area">
        {todasPerguntasRespondidas() ? (
          <button
            onClick={() => setShowConclusao(true)}
            className="btn btn-primary btn-large"
            disabled={salvando}
          >
            Finalizar Auditoria
          </button>
        ) : (
          <div className="conclusao-info">
            <span>
              {
                Object.keys(respostas).filter(
                  (id) => respostas[id]?.tipoRespostaId
                ).length
              }{" "}
              de {perguntas.length} perguntas respondidas
            </span>
            <small>
              Responda todas as perguntas para finalizar a auditoria
            </small>
          </div>
        )}
      </div>

      {/* Modal de confirmação */}
      {showConclusao && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Finalizar Auditoria</h3>
            <p>Tem certeza que deseja finalizar esta auditoria?</p>
            <p>
              <strong>
                Todas as {perguntas.length} perguntas foram respondidas.
              </strong>
            </p>
            <p>Após finalizar, você não poderá mais alterar as respostas.</p>

            <div className="modal-actions">
              <button
                onClick={() => setShowConclusao(false)}
                className="btn btn-outline"
                disabled={salvando}
              >
                Cancelar
              </button>
              <button
                onClick={finalizarAuditoria}
                className="btn btn-primary"
                disabled={salvando}
              >
                {salvando ? "Finalizando..." : "Finalizar Auditoria"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExecutarAuditoriaView;
