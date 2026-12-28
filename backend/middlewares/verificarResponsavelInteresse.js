const db = require('../services/jsonService');

// Só o responsável pelo animal pode aceitar ou recusar a solicitação.
async function verificarResponsavelInteresse(req, res, next) {
  const interesse = (await db.ler('interesses.json')).find((i) => i.id === req.params.id);
  if (!interesse) return res.status(404).json({ erro: 'Solicitação não encontrada.' });

  const animal = (await db.ler('animais.json')).find((a) => a.id === interesse.animalId);
  if (!animal || animal.responsavelId !== req.usuarioId) {
    return res.status(403).json({ erro: 'Você não é o responsável pelo animal desta solicitação.' });
  }
  next();
}

module.exports = verificarResponsavelInteresse;
