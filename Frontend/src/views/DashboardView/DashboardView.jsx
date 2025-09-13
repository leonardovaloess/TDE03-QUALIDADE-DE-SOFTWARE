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
        </div>
      </main>
    </div>
  );
};

export default DashboardView;
