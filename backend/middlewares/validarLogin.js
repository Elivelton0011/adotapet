function validarLogin(req, res, next) {
  const { email, senha } = req.body || {};
  if (typeof email !== 'string' || !email.trim() || typeof senha !== 'string' || !senha) {
    return res.status(400).json({ erro: 'E-mail e senha são obrigatórios.' });
  }
  next();
}

module.exports = validarLogin;
