const db = require('../services/jsonService');

const MAX_MENSAGEM = 500;

// Valida o corpo do POST /interesses e aplica as regras de negócio da adoção:
//   1) não pode demonstrar interesse no próprio animal;
//   2) não pode haver solicitação duplicada (mesmo usuário + mesmo animal);
//   3) o animal precisa estar disponível.
async function validarInteresse(req, res, next) {
  const { animalId, mensagem } = req.body || {};

  const erros = [];
  if (!Number.isInteger(animalId) || animalId < 1) {
    erros.push('O campo "animalId" deve ser um número inteiro positivo.');
  }
  if (typeof mensagem !== 'string' || !mensagem.trim()) {
    erros.push('O campo "mensagem" é obrigatório.');
  } else if (mensagem.trim().length > MAX_MENSAGEM) {
    erros.push(`A mensagem deve ter no máximo ${MAX_MENSAGEM} caracteres.`);
  }
  if (erros.length) return res.status(400).json({ erro: 'Dados inválidos.', detalhes: erros });

  const animal = (await db.ler('animais.json')).find((a) => a.id === animalId);
  if (!animal) return res.status(404).json({ erro: 'Animal não encontrado.' });

  if (animal.responsavelId === req.usuarioId) {
    return res.status(403).json({ erro: 'Você não pode demonstrar interesse no seu próprio animal.' });
  }
  if (animal.status !== 'disponivel') {
    return res.status(409).json({ erro: 'Este animal não está mais disponível para adoção.' });
  }

  const duplicado = (await db.ler('interesses.json'))
    .some((i) => i.animalId === animalId && i.usuarioId === req.usuarioId);
  if (duplicado) {
    return res.status(409).json({ erro: 'Você já demonstrou interesse neste animal.' });
  }

  req.animal = animal;
  next();
}

module.exports = validarInteresse;
