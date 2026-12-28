const fs = require('node:fs');
const { caminho } = require('../services/jsonService');

// Responde 500 se o arquivo JSON usado pela rota não existir.
const verificarArquivo = (arquivo) => (req, res, next) => {
  if (!fs.existsSync(caminho(arquivo))) {
    return res.status(500).json({ erro: `Arquivo ${arquivo} não encontrado no servidor.` });
  }
  next();
};

module.exports = verificarArquivo;
