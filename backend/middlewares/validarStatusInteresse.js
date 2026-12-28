// No PUT /interesses/:id o responsável só pode aceitar ou recusar.
// ("pendente" é o status inicial, definido pelo servidor.)
const STATUS = ['aceito', 'recusado'];

function validarStatusInteresse(req, res, next) {
  const status = (req.body || {}).status;
  if (!STATUS.includes(status)) {
    return res.status(400).json({ erro: `Status inválido. Use: ${STATUS.join(', ')}.` });
  }
  next();
}

module.exports = validarStatusInteresse;
