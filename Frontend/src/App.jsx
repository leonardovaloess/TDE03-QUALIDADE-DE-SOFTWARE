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

          {/* Rota 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
