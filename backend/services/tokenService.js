// Token assinado (HMAC) que identifica o usuário logado.
const crypto = require('node:crypto');

// Sem a variável SEGREDO_TOKEN, reiniciar o servidor invalida os logins.
const SEGREDO = process.env.SEGREDO_TOKEN || crypto.randomBytes(32).toString('hex');
const VALIDADE_MS = 8 * 60 * 60 * 1000; // 8 horas

const assinar = (texto) => crypto.createHmac('sha256', SEGREDO).update(texto).digest('base64url');

function criarToken(usuarioId) {
  const dados = Buffer.from(JSON.stringify({ id: usuarioId, exp: Date.now() + VALIDADE_MS })).toString('base64url');
  return `${dados}.${assinar(dados)}`;
}

// Retorna o id do usuário, ou null se o token for inválido ou expirado.
function lerToken(token) {
  const [dados, assinatura, sobra] = token.split('.');
  if (!dados || !assinatura || sobra !== undefined) return null;
  const esperada = Buffer.from(assinar(dados));
  const recebida = Buffer.from(assinatura);
  if (esperada.length !== recebida.length || !crypto.timingSafeEqual(esperada, recebida)) return null;
  const { id, exp } = JSON.parse(Buffer.from(dados, 'base64url'));
  return exp > Date.now() ? id : null;
}

module.exports = { criarToken, lerToken };
