// Exemplo de controller para checklist
// const checklistService = require('../Service/checklistService');

// const checklistController = {
//   getAll: async (req, res) => {
//     try {
//       const checklists = await checklistService.getAll();
//       res.json(checklists);
//     } catch (error) {
//       res.status(500).json({ error: error.message });
//     }
//   },

//   create: async (req, res) => {
//     try {
//       const checklist = await checklistService.create(req.body);
//       res.status(201).json(checklist);
//     } catch (error) {
//       res.status(400).json({ error: error.message });
//     }
//   },

//   getById: async (req, res) => {
//     try {
//       const checklist = await checklistService.getById(req.params.id);
//       if (!checklist) {
//         return res.status(404).json({ error: 'Checklist não encontrado' });
//       }
//       res.json(checklist);
//     } catch (error) {
//       res.status(500).json({ error: error.message });
//     }
//   },

//   update: async (req, res) => {
//     try {
//       const checklist = await checklistService.update(req.params.id, req.body);
//       res.json(checklist);
//     } catch (error) {
//       res.status(400).json({ error: error.message });
//     }
//   },

//   delete: async (req, res) => {
//     try {
//       await checklistService.delete(req.params.id);
//       res.status(204).send();
//     } catch (error) {
//       res.status(500).json({ error: error.message });
//     }
//   }
// };

// module.exports = checklistController;
