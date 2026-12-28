// Hash de senhas com o módulo nativo do Node (scrypt), sem bibliotecas extras.
const crypto = require('node:crypto');
const { promisify } = require('node:util');
const scrypt = promisify(crypto.scrypt);

async function gerarHash(senha) {
  const sal = crypto.randomBytes(16).toString('hex');
  const hash = await scrypt(senha, sal, 64);
  return `${sal}:${hash.toString('hex')}`;
}

async function conferirSenha(senha, armazenado) {
  const [sal, hash] = String(armazenado).split(':');
  // Senha fora do formato "sal:hash" (ex.: texto puro) nunca confere.
  if (!sal || !hash) return false;
  const calculado = await scrypt(senha, sal, 64);
  const esperado = Buffer.from(hash, 'hex');
  return esperado.length === calculado.length && crypto.timingSafeEqual(calculado, esperado);
}

module.exports = { gerarHash, conferirSenha };
