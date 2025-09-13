import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import auditoriaService from "../../service/auditoriaService";
import "./AuditoriaForm.scss";

const EditarAuditoriaView = () => {
  const [auditoria, setAuditoria] = useState(null);
  const [formData, setFormData] = useState({
    nome: "",
    dataInicio: "",
    checklistId: "",
    observacoes: "",
  });
  const [checklists, setChecklists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState([]);

  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    carregarDados();
  }, [id]);

  const carregarDados = async () => {
    try {
      setLoading(true);
      setErrors([]);

      const [auditoriaResponse, checklistsResponse] = await Promise.all([
        auditoriaService.buscarAuditoria(id),
        auditoriaService.listarChecklists(),
      ]);

      const auditoriaData = auditoriaResponse.data;
      setAuditoria(auditoriaData);
      setChecklists(checklistsResponse.data);

      // Formatar data para input date (YYYY-MM-DD)
      const dataInicio = auditoriaData.dataInicio
        ? auditoriaData.dataInicio.split("T")[0]
        : "";

      setFormData({
        nome: auditoriaData.nome || "",
        dataInicio: dataInicio,
        checklistId: auditoriaData.checklistId
          ? auditoriaData.checklistId.toString()
          : "",
        observacoes: auditoriaData.observacoes || "",
      });
    } catch (err) {
      setErrors([err.message]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Limpar erros quando o usuário começar a digitar
    if (errors.length > 0) {
      setErrors([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validação
    const validationErrors = [];
    if (!formData.nome.trim()) {
      validationErrors.push("Nome da auditoria é obrigatório");
    }
    if (!formData.dataInicio) {
      validationErrors.push("Data de início é obrigatória");
    }
    if (!formData.checklistId) {
      validationErrors.push("Checklist é obrigatório");
    }

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      setSaving(true);
      setErrors([]);

      await auditoriaService.editarAuditoria(id, {
        nome: formData.nome.trim(),
        dataInicio: formData.dataInicio,
        checklistId: parseInt(formData.checklistId),
        observacoes: formData.observacoes.trim(),
      });

      navigate(`/auditorias/${id}/visualizar`);
    } catch (err) {
      setErrors([err.message]);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate(`/auditorias`);
  };

  if (loading) {
    return (
      <div className="auditoria-form-container">
        <div className="loading">Carregando auditoria...</div>
      </div>
    );
  }

  if (errors.length > 0 && !auditoria) {
    return (
      <div className="auditoria-form-container">
        <div className="auditoria-form-header">
          <div className="header-left">
            <button
              onClick={() => navigate("/auditorias")}
              className="btn btn-outline btn-back"
              title="Voltar às Auditorias"
            >
              ← Auditorias
            </button>
            <h1>Editar Auditoria</h1>
          </div>
        </div>
        <div className="error-messages">
          {errors.map((error, index) => (
            <div key={index} className="error-message">
              {error}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (auditoria && auditoria.status !== "EM_ANDAMENTO") {
    return (
      <div className="auditoria-form-container">
        <div className="auditoria-form-header">
          <div className="header-left">
            <button
              onClick={() => navigate(`/auditorias/${id}/visualizar`)}
              className="btn btn-outline btn-back"
              title="Voltar à Visualização"
            >
              ← Visualizar
            </button>
            <h1>Editar Auditoria</h1>
          </div>
        </div>
        <div className="warning-message">
          <h3>⚠️ Auditoria não pode ser editada</h3>
          <p>
            Esta auditoria está no status "
            {auditoriaService.formatarStatus(auditoria.status)}" e não pode mais
            ser editada. Apenas auditorias em andamento podem ser editadas.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="auditoria-form-container">
      <div className="auditoria-form-header">
        <div className="header-left">
          <button
            onClick={() => navigate(`/auditorias/${id}/visualizar`)}
            className="btn btn-outline btn-back"
            title="Voltar à Visualização"
          >
            ← Visualizar
          </button>
          <div>
            <h1>Editar Auditoria</h1>
            <p className="subtitle">
              Edite as informações básicas da auditoria
            </p>
          </div>
        </div>
      </div>

      {errors.length > 0 && (
        <div className="error-messages">
          {errors.map((error, index) => (
            <div key={index} className="error-message">
              {error}
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="auditoria-form">
        <div className="form-group">
          <label htmlFor="nome" className="form-label required">
            Nome da Auditoria
          </label>
          <input
            type="text"
            id="nome"
            name="nome"
            value={formData.nome}
            onChange={handleInputChange}
            className="form-input"
            placeholder="Digite o nome da auditoria"
            required
            disabled={saving}
          />
          <small className="form-help">
            Nome descritivo para identificar a auditoria
          </small>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="dataInicio" className="form-label required">
              Data de Início
            </label>
            <input
              type="date"
              id="dataInicio"
              name="dataInicio"
              value={formData.dataInicio}
              onChange={handleInputChange}
              className="form-input"
              required
              disabled={saving}
            />
            <small className="form-help">Data de início da auditoria</small>
          </div>

          <div className="form-group">
            <label htmlFor="checklistId" className="form-label required">
              Checklist
            </label>
            <select
              id="checklistId"
              name="checklistId"
              value={formData.checklistId}
              onChange={handleInputChange}
              className="form-select"
              required
              disabled={saving}
            >
              <option value="">Selecione um checklist</option>
              {checklists.map((checklist) => (
                <option key={checklist.id} value={checklist.id}>
                  {checklist.nome}
                </option>
              ))}
            </select>
            <small className="form-help">
              Checklist que será utilizado na auditoria
            </small>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="observacoes" className="form-label">
            Observações
          </label>
          <textarea
            id="observacoes"
            name="observacoes"
            value={formData.observacoes}
            onChange={handleInputChange}
            className="form-textarea"
            rows="4"
            placeholder="Observações adicionais sobre a auditoria..."
            disabled={saving}
          />
          <small className="form-help">
            Informações adicionais sobre objetivos, escopo ou outras observações
            relevantes
          </small>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={handleCancel}
            className="btn btn-outline"
            disabled={saving}
          >
            Cancelar
          </button>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Salvando..." : "Salvar Alterações"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditarAuditoriaView;
