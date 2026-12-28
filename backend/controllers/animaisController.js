const db = require('../services/jsonService');

const ARQUIVO = 'animais.json';
const naoEncontrado = (res) => res.status(404).json({ erro: 'Animal não encontrado.' });

// Copia só os campos que o cliente pode definir.
// Assim ninguém escolhe o próprio "id" ou "responsavelId" pelo corpo da requisição.
function camposDoAnimal(body) {
  return {
    nome: body.nome.trim(),
    especie: body.especie,
    raca: body.raca.trim(),
    idade: body.idade,
    porte: body.porte,
    sexo: body.sexo,
    descricao: body.descricao.trim(),
    localizacao: body.localizacao.trim(),
  };
}

// GET /animais (todos) ou GET /animais?status=disponivel
async function listar(req, res) {
  const animais = await db.ler(ARQUIVO);
  const { status } = req.query;
  res.json(status ? animais.filter((a) => a.status === status) : animais);
}

async function buscarPorId(req, res) {
  const animais = await db.ler(ARQUIVO);
  const animal = animais.find((a) => a.id === req.params.id);
  if (!animal) return naoEncontrado(res);
  res.json(animal);
}

async function cadastrar(req, res) {
  const novo = await db.atualizar(ARQUIVO, (animais) => {
    const animal = {
      id: db.proximoId(animais),
      ...camposDoAnimal(req.body),
      imagem: req.body.imagem || '',
      status: 'disponivel',
      responsavelId: req.usuarioId,
    };
    animais.push(animal);
    return animal;
  });
  res.status(201).json(novo);
}

async function editar(req, res) {
  const editado = await db.atualizar(ARQUIVO, (animais) => {
    const animal = animais.find((a) => a.id === req.params.id);
    if (!animal) return null;
    Object.assign(animal, camposDoAnimal(req.body));
    // Imagem e status só mudam se forem enviados.
    if (req.body.imagem !== undefined) animal.imagem = req.body.imagem;
    if (req.body.status !== undefined) animal.status = req.body.status;
    return animal;
  });
  if (!editado) return naoEncontrado(res);
  res.json(editado);
}

async function excluir(req, res) {
  const removido = await db.atualizar(ARQUIVO, (animais) => {
    const indice = animais.findIndex((a) => a.id === req.params.id);
    if (indice === -1) return false;
    animais.splice(indice, 1);
    return true;
  });
  if (!removido) return naoEncontrado(res);
  // Remove também as solicitações do animal excluído (evita registros órfãos).
  await db.atualizar('interesses.json', (interesses) => {
    const restantes = interesses.filter((i) => i.animalId !== req.params.id);
    interesses.splice(0, interesses.length, ...restantes);
  });
  res.status(204).end();
}

module.exports = { listar, buscarPorId, cadastrar, editar, excluir };
