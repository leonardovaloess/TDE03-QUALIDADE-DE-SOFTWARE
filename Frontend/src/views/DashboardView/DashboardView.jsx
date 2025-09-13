import React from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../../service/authService";
import "./DashboardView.scss";

const DashboardView = () => {
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();

  const handleLogout = async () => {
    await authService.logout();
    navigate("/login");
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Sistema de Auditoria de Qualidade</h1>
          <div className="user-info">
            <span>Bem-vindo, {currentUser?.nome}!</span>
            <button onClick={handleLogout} className="logout-button">
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="dashboard-grid">
          <div className="dashboard-card">
            <div className="card-icon">📋</div>
            <div className="card-content">
              <h3>Checklists</h3>
              <p>Gerenciar checklists de auditoria</p>
              <button className="card-button">Acessar</button>
            </div>
          </div>

          <div className="dashboard-card">
            <div className="card-icon">🔍</div>
            <div className="card-content">
              <h3>Auditorias</h3>
              <p>Realizar e acompanhar auditorias</p>
              <button
                className="card-button"
                onClick={() => navigate("/auditorias")}
              >
                Acessar
              </button>
            </div>
          </div>

          <div className="dashboard-card">
            <div className="card-icon">⚠️</div>
            <div className="card-content">
              <h3>Não Conformidades</h3>
              <p>Gerenciar não conformidades</p>
              <button
                className="card-button"
                onClick={() => navigate("/nao-conformidades")}
              >
                Acessar
              </button>
            </div>
          </div>

          <div className="dashboard-card">
            <div className="card-icon">📊</div>
            <div className="card-content">
              <h3>Relatórios</h3>
              <p>Visualizar métricas e relatórios</p>
              <button className="card-button">Acessar</button>
            </div>
          </div>
        </div>

        <div className="stats-section">
          <h2>Resumo do Sistema</h2>
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-number">12</div>
              <div className="stat-label">Auditorias Ativas</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">5</div>
              <div className="stat-label">NCs Abertas</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">85%</div>
              <div className="stat-label">Aderência Média</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">3</div>
              <div className="stat-label">Escalações</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardView;
