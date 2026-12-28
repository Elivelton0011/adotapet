// Bloqueia IDs que não sejam números inteiros positivos (ex.: /animais/abc).
function validarId(req, res, next) {
  if (!/^[1-9]\d*$/.test(req.params.id)) {
    return res.status(400).json({ erro: 'O ID deve ser um número inteiro positivo.' });
  }
  req.params.id = Number(req.params.id);
  next();
}

module.exports = validarId;
