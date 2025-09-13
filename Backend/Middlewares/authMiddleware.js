// Middleware de autenticação (exemplo)
// const authMiddleware = (req, res, next) => {
//   try {
//     const token = req.headers.authorization?.split(' ')[1];
//     if (!token) {
//       return res.status(401).json({ error: 'Token não fornecido' });
//     }
//     // Verificar token
//     next();
//   } catch (error) {
//     res.status(401).json({ error: 'Token inválido' });
//   }
// };

// module.exports = authMiddleware;
