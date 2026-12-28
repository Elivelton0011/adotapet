// O status é opcional na edição, mas se for enviado precisa ser válido.
const STATUS = ['disponivel', 'adotado'];

function validarStatusAnimal(req, res, next) {
  if (req.body.status !== undefined && !STATUS.includes(req.body.status)) {
    return res.status(400).json({ erro: `Status inválido. Use: ${STATUS.join(', ')}.` });
  }
  next();
}

module.exports = validarStatusAnimal;
