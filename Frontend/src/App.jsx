import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./App.css";
import ExemploView from "./views/ExemploView/ExemploView.jsx";

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<ExemploView />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
