const db = require('../services/jsonService');

const ARQUIVO = 'interesses.json';

// Acrescenta dados do animal e do solicitante à resposta (não são gravados no JSON).
// O e-mail só é mostrado ao responsável pelo animal.
async function detalhar(interesses, { mostrarSolicitante }) {
  const animais = await db.ler('animais.json');
  const usuarios = await db.ler('usuarios.json');
  return interesses.map((i) => {
    const animal = animais.find((a) => a.id === i.animalId);
    const resposta = {
      ...i,
      animal: animal ? { id: animal.id, nome: animal.nome, imagem: animal.imagem, status: animal.status } : null,
    };
    if (mostrarSolicitante) {
      const usuario = usuarios.find((u) => u.id === i.usuarioId);
      resposta.solicitante = usuario ? { id: usuario.id, nome: usuario.nome, email: usuario.email } : null;
    }
    return resposta;
  });
}

// GET /interesses -> solicitações RECEBIDAS (dos animais do usuário logado)
async function listarRecebidas(req, res) {
  const animais = await db.ler('animais.json');
  const meusAnimais = animais.filter((a) => a.responsavelId === req.usuarioId).map((a) => a.id);
  const interesses = (await db.ler(ARQUIVO)).filter((i) => meusAnimais.includes(i.animalId));
  res.json(await detalhar(interesses, { mostrarSolicitante: true }));
}

// GET /interesses/meus -> solicitações ENVIADAS pelo usuário logado
async function listarMeus(req, res) {
  const interesses = (await db.ler(ARQUIVO)).filter((i) => i.usuarioId === req.usuarioId);
  res.json(await detalhar(interesses, { mostrarSolicitante: false }));
}

// POST /interesses (as regras de negócio já foram checadas em validarInteresse)
async function cadastrar(req, res) {
  const novo = await db.atualizar(ARQUIVO, (interesses) => {
    // Checa de novo dentro da fila: evita duplicidade em requisições simultâneas.
    if (interesses.some((i) => i.animalId === req.body.animalId && i.usuarioId === req.usuarioId)) {
      return null;
    }
    const interesse = {
      id: db.proximoId(interesses),
      animalId: req.body.animalId,
      usuarioId: req.usuarioId,
      mensagem: req.body.mensagem.trim(),
      dataSolicitacao: new Date().toISOString(),
      status: 'pendente',
    };
    interesses.push(interesse);
    return interesse;
  });
  if (!novo) return res.status(409).json({ erro: 'Você já demonstrou interesse neste animal.' });
  res.status(201).json(novo);
}

// PUT /interesses/:id  { "status": "aceito" | "recusado" }
async function atualizar(req, res) {
  const { status } = req.body;

  const interesse = await db.atualizar(ARQUIVO, (interesses) => {
    const item = interesses.find((i) => i.id === req.params.id);
    if (!item) return { erro: 404 };
    if (item.status !== 'pendente') return { erro: 409 };
    item.status = status;
    return { item: { ...item } };
  });

  if (interesse.erro === 404) return res.status(404).json({ erro: 'Solicitação não encontrada.' });
  if (interesse.erro === 409) {
    return res.status(409).json({ erro: 'Esta solicitação já foi respondida.' });
  }

  // Adoção concluída: o animal deixa de aparecer como disponível
  // e as outras solicitações pendentes dele são recusadas.
  if (status === 'aceito') {
    const { animalId } = interesse.item;
    await db.atualizar('animais.json', (animais) => {
      const animal = animais.find((a) => a.id === animalId);
      if (animal) animal.status = 'adotado';
    });
    await db.atualizar(ARQUIVO, (interesses) => {
      interesses
        .filter((i) => i.animalId === animalId && i.id !== interesse.item.id && i.status === 'pendente')
        .forEach((i) => { i.status = 'recusado'; });
    });
  }

  res.json(interesse.item);
}

module.exports = { listarRecebidas, listarMeus, cadastrar, atualizar };
