const express = require("express");
const router = express.Router();
const {
  authMiddleware,
  authOptional,
} = require("./Middlewares/authMiddleware");

// Importar controllers
const authController = require("./Controller/authController");
// const checklistController = require('./Controller/checklistController');
// const auditoriaController = require('./Controller/auditoriaController');
// const naoConformidadeController = require('./Controller/naoConformidadeController');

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
// router.get('/auditorias', authMiddleware, auditoriaController.getAll);
// router.post('/auditorias', authMiddleware, auditoriaController.create);
// router.get('/auditorias/:id', authMiddleware, auditoriaController.getById);
// router.put('/auditorias/:id', authMiddleware, auditoriaController.update);
// router.get('/auditorias/:id/percentual-aderencia', authMiddleware, auditoriaController.calcularPercentualAderencia);

// Rotas para Não Conformidades (protegidas)
// router.get('/nao-conformidades', authMiddleware, naoConformidadeController.getAll);
// router.post('/nao-conformidades', authMiddleware, naoConformidadeController.create);
// router.get('/nao-conformidades/:id', authMiddleware, naoConformidadeController.getById);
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
