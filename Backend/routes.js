const express = require("express");
const router = express.Router();
const {
  authMiddleware,
  authOptional,
} = require("./Middlewares/authMiddleware");

// Importar controllers
const authController = require("./Controller/authController");
const auditoriaController = require("./Controller/auditoriaController");
const naoConformidadeController = require("./Controller/naoConformidadeController");
// const checklistController = require('./Controller/checklistController');

// Rotas de Autenticação (públicas)
router.post("/auth/login", authController.login);
router.post("/auth/logout", authController.logout);

// Rotas protegidas (requerem autenticação)
router.get("/auth/me", authMiddleware, authController.me);

// Rotas para Checklist (protegidas)
// router.get('/checklists', authMiddleware, checklistController.getAll);
// router.post('/checklists', authMiddleware, checklistController.create);
// router.get('/checklists/:id', authMiddleware, checklistController.getById);
// router.put('/checklists/:id', authMiddleware, checklistController.update);
// router.delete('/checklists/:id', authMiddleware, checklistController.delete);

// Rotas para Auditoria (protegidas)
router.get("/auditorias", authMiddleware, auditoriaController.listarAuditorias);
router.post("/auditorias", authMiddleware, auditoriaController.criarAuditoria);
router.get(
  "/auditorias/dados/checklists",
  authMiddleware,
  auditoriaController.listarChecklists
);
router.get(
  "/auditorias/dados/usuarios",
  authMiddleware,
  auditoriaController.listarUsuarios
);
router.get(
  "/auditorias/dados/tipos-resposta",
  authMiddleware,
  auditoriaController.listarTiposResposta
);
router.get(
  "/auditorias/dados/checklist/:id/perguntas",
  authMiddleware,
  auditoriaController.listarPerguntasChecklist
);
router.get(
  "/auditorias/:id",
  authMiddleware,
  auditoriaController.buscarAuditoria
);
router.put(
  "/auditorias/:id",
  authMiddleware,
  auditoriaController.atualizarAuditoria
);
router.delete(
  "/auditorias/:id",
  authMiddleware,
  auditoriaController.excluirAuditoria
);
router.put(
  "/auditorias/:id/finalizar",
  authMiddleware,
  auditoriaController.finalizarAuditoria
);
router.get(
  "/auditorias/:id/respostas",
  authMiddleware,
  auditoriaController.listarRespostasAuditoria
);
router.post(
  "/auditorias/:id/respostas",
  authMiddleware,
  auditoriaController.salvarResposta
);
router.get(
  "/auditorias/:id/nao-conformidades",
  authMiddleware,
  auditoriaController.listarNaoConformidades
);

// Rotas para Não Conformidades (protegidas)
router.get(
  "/nao-conformidades",
  authMiddleware,
  naoConformidadeController.listar
);
router.get(
  "/nao-conformidades/:id",
  authMiddleware,
  naoConformidadeController.buscarPorId
);
// router.post('/nao-conformidades', authMiddleware, naoConformidadeController.create);
// router.put('/nao-conformidades/:id', authMiddleware, naoConformidadeController.update);
// router.post('/nao-conformidades/:id/escalonar', authMiddleware, naoConformidadeController.escalonar);

// Rota de teste (pública)
router.get("/status", (req, res) => {
  res.json({
    status: "API funcionando",
    timestamp: new Date().toISOString(),
    authenticated: !!req.user,
  });
});

module.exports = router;
