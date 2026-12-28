// Centraliza a leitura e a escrita dos arquivos JSON.
const fs = require('node:fs/promises');
const path = require('node:path');

const PASTA = path.join(__dirname, '..', 'data');
let fila = Promise.resolve(); // uma escrita por vez, para não perder dados

const caminho = (arquivo) => path.join(PASTA, arquivo);

async function ler(arquivo) {
  return JSON.parse(await fs.readFile(caminho(arquivo), 'utf8'));
}

// Lê, aplica a alteração e grava. Retorna o que a função "alterar" retornar.
function atualizar(arquivo, alterar) {
  const operacao = fila.then(async () => {
    const dados = await ler(arquivo);
    const resultado = await alterar(dados);
    const temporario = `${caminho(arquivo)}.tmp`;
    await fs.writeFile(temporario, JSON.stringify(dados, null, 2));
    await fs.rename(temporario, caminho(arquivo));
    return resultado;
  });
  fila = operacao.catch(() => {}); // um erro não trava a fila
  return operacao;
}

const proximoId = (lista) => lista.reduce((maior, item) => Math.max(maior, item.id), 0) + 1;

module.exports = { ler, atualizar, proximoId, caminho };
