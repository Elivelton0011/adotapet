// Middleware de regra de negócio exclusivo do tema (quesitos 4 e 5).
const PORTES = ['pequeno', 'medio', 'grande'];

function validarPorte(req, res, next) {
  if (!PORTES.includes(req.body.porte)) {
    return res.status(400).json({ erro: `Porte inválido. Use: ${PORTES.join(', ')}.` });
  }
  next();
}

module.exports = validarPorte;
