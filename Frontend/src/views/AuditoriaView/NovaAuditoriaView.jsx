import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import auditoriaService from "../../service/auditoriaService";
import "./AuditoriaForm.scss";

const NovaAuditoriaView = () => {
  const [formData, setFormData] = useState({
    nome: "",
    checklistId: "",
    usuarioId: "",
    observacoes: "",
  });

  const [checklists, setChecklists] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      setLoading(true);
      const [checklistsResponse, usuariosResponse] = await Promise.all([
        auditoriaService.listarChecklists(),
        auditoriaService.listarUsuarios(),
      ]);

      setChecklists(checklistsResponse.data);
      setUsuarios(usuariosResponse.data);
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

    // Validar dados
    const validationErrors = auditoriaService.validarDadosAuditoria(formData);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      setSaving(true);
      setErrors([]);

      const dadosParaEnvio = {
        ...formData,
        checklistId: parseInt(formData.checklistId),
        usuarioId: parseInt(formData.usuarioId),
      };

      await auditoriaService.criarAuditoria(dadosParaEnvio);
      navigate("/auditorias");
    } catch (err) {
      setErrors([err.message]);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate("/auditorias");
  };

  if (loading) {
    return (
      <div className="auditoria-form-container">
        <div className="loading">Carregando dados...</div>
      </div>
    );
  }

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
          <div>
            <h1>Nova Auditoria</h1>
            <p className="subtitle">
              Crie uma nova auditoria selecionando um checklist e responsável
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
            placeholder="Ex: Auditoria de Qualidade - Setor Produção"
            required
          />
          <small className="form-help">
            Nome descritivo para identificar a auditoria
          </small>
        </div>

        <div className="form-row">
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

          <div className="form-group">
            <label htmlFor="usuarioId" className="form-label required">
              Responsável
            </label>
            <select
              id="usuarioId"
              name="usuarioId"
              value={formData.usuarioId}
              onChange={handleInputChange}
              className="form-select"
              required
            >
              <option value="">Selecione um responsável</option>
              {usuarios.map((usuario) => (
                <option key={usuario.id} value={usuario.id}>
                  {usuario.nome}
                </option>
              ))}
            </select>
            <small className="form-help">
              Usuário responsável por conduzir a auditoria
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
            {saving ? "Criando..." : "Criar Auditoria"}
          </button>
        </div>
      </form>

      {(checklists.length === 0 || usuarios.length === 0) && (
        <div className="warning-message">
          <h3>⚠️ Dados necessários não encontrados</h3>
          {checklists.length === 0 && (
            <p>
              • Nenhum checklist ativo encontrado. Crie um checklist antes de
              criar uma auditoria.
            </p>
          )}
          {usuarios.length === 0 && (
            <p>
              • Nenhum usuário ativo encontrado. Cadastre usuários antes de
              criar uma auditoria.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default NovaAuditoriaView;
