const db = require('../services/jsonService');

// Só o responsável pelo anúncio pode editar ou excluir o animal.
async function verificarDono(req, res, next) {
  const animal = (await db.ler('animais.json')).find((a) => a.id === req.params.id);
  if (!animal) return res.status(404).json({ erro: 'Animal não encontrado.' });
  if (animal.responsavelId !== req.usuarioId) {
    return res.status(403).json({ erro: 'Você não é o responsável por este animal.' });
  }
  next();
}

module.exports = verificarDono;
