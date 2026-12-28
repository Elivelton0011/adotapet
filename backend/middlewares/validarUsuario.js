const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validarUsuario(req, res, next) {
  const { nome, email, senha } = req.body || {};
  const erros = [];
  if (typeof nome !== 'string' || nome.trim().length < 3) {
    erros.push('O campo "nome" é obrigatório (mínimo de 3 caracteres).');
  }
  if (typeof email !== 'string' || !EMAIL.test(email.trim())) {
    erros.push('Informe um e-mail válido.');
  }
  if (typeof senha !== 'string' || senha.length < 6) {
    erros.push('A senha deve ter pelo menos 6 caracteres.');
  }
  if (erros.length) return res.status(400).json({ erro: 'Dados inválidos.', detalhes: erros });
  next();
}

module.exports = validarUsuario;
