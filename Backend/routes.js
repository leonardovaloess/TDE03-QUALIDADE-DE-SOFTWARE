const express = require("express");
const router = express.Router();

// Importar controllers quando criados
// const checklistController = require('./Controller/checklistController');
// const auditoriaController = require('./Controller/auditoriaController');
// const naoConformidadeController = require('./Controller/naoConformidadeController');

// Rotas para Checklist
// router.get('/checklists', checklistController.getAll);
// router.post('/checklists', checklistController.create);
// router.get('/checklists/:id', checklistController.getById);
// router.put('/checklists/:id', checklistController.update);
// router.delete('/checklists/:id', checklistController.delete);

// Rotas para Auditoria
// router.get('/auditorias', auditoriaController.getAll);
// router.post('/auditorias', auditoriaController.create);
// router.get('/auditorias/:id', auditoriaController.getById);
// router.put('/auditorias/:id', auditoriaController.update);
// router.get('/auditorias/:id/percentual-aderencia', auditoriaController.calcularPercentualAderencia);

// Rotas para Não Conformidades
// router.get('/nao-conformidades', naoConformidadeController.getAll);
// router.post('/nao-conformidades', naoConformidadeController.create);
// router.get('/nao-conformidades/:id', naoConformidadeController.getById);
// router.put('/nao-conformidades/:id', naoConformidadeController.update);
// router.post('/nao-conformidades/:id/escalonar', naoConformidadeController.escalonar);

// Rota de teste
router.get("/status", (req, res) => {
  res.json({ status: "API funcionando", timestamp: new Date().toISOString() });
});

module.exports = router;
