const { lerToken } = require('../services/tokenService');

// Exige o cabeçalho "Authorization: Bearer <token>" e define req.usuarioId.
function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  const id = tipo === 'Bearer' && token ? lerToken(token) : null;
  if (!id) return res.status(401).json({ erro: 'Faça login para continuar.' });
  req.usuarioId = id;
  next();
}

module.exports = autenticar;
