import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import "./App.css";
import LoginView from "./views/LoginView/LoginView.jsx";
import DashboardView from "./views/DashboardView/DashboardView.jsx";
import AuditoriaView from "./views/AuditoriaView/AuditoriaView.jsx";
import NovaAuditoriaView from "./views/AuditoriaView/NovaAuditoriaView.jsx";
import VisualizarAuditoriaView from "./views/AuditoriaView/VisualizarAuditoriaView.jsx";
import EditarAuditoriaView from "./views/AuditoriaView/EditarAuditoriaView.jsx";
import ExecutarAuditoriaView from "./views/AuditoriaView/ExecutarAuditoriaView.jsx";
import ResumoAuditoriaView from "./views/AuditoriaView/ResumoAuditoriaView.jsx";
import SelecionarAuditoriaView from "./views/NaoConformidadeView/SelecionarAuditoriaView.jsx";
import NaoConformidadeListView from "./views/NaoConformidadeView/NaoConformidadeListView.jsx";
import NaoConformidadeDetailView from "./views/NaoConformidadeView/NaoConformidadeDetailView.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { authService } from "./service/authService";

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Rota raiz - redireciona baseado na autenticação */}
          <Route
            path="/"
            element={
              authService.isAuthenticated() ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          {/* Rota de login */}
          <Route path="/login" element={<LoginView />} />

          {/* Rotas protegidas */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardView />
              </ProtectedRoute>
            }
          />

          {/* Rotas de Auditoria */}
          <Route
            path="/auditorias"
            element={
              <ProtectedRoute>
                <AuditoriaView />
              </ProtectedRoute>
            }
          />

          <Route
            path="/auditorias/nova"
            element={
              <ProtectedRoute>
                <NovaAuditoriaView />
              </ProtectedRoute>
            }
          />

          <Route
            path="/auditorias/:id"
            element={
              <ProtectedRoute>
                <VisualizarAuditoriaView />
              </ProtectedRoute>
            }
          />

          <Route
            path="/auditorias/:id/editar"
            element={
              <ProtectedRoute>
                <EditarAuditoriaView />
              </ProtectedRoute>
            }
          />

          <Route
            path="/auditorias/:id/executar"
            element={
              <ProtectedRoute>
                <ExecutarAuditoriaView />
              </ProtectedRoute>
            }
          />

          <Route
            path="/auditorias/:id/resumo"
            element={
              <ProtectedRoute>
                <ResumoAuditoriaView />
              </ProtectedRoute>
            }
          />

          {/* Rotas de Não Conformidades */}
          <Route
            path="/nao-conformidades"
            element={
              <ProtectedRoute>
                <SelecionarAuditoriaView />
              </ProtectedRoute>
            }
          />

          <Route
            path="/nao-conformidades/auditoria/:auditoriaId"
            element={
              <ProtectedRoute>
                <NaoConformidadeListView />
              </ProtectedRoute>
            }
          />

          <Route
            path="/nao-conformidades/:id/detalhe"
            element={
              <ProtectedRoute>
                <NaoConformidadeDetailView />
              </ProtectedRoute>
            }
          />

          {/* Rota 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
