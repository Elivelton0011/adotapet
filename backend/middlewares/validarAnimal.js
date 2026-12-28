// Validação padrão: campos obrigatórios e formatos.
// O porte fica de fora porque tem o próprio middleware (validarPorte).
const ESPECIES = ['cachorro', 'gato', 'outro'];
const SEXOS = ['macho', 'femea'];
const TEXTOS = ['nome', 'raca', 'descricao', 'localizacao'];

function urlValida(valor) {
  try {
    return ['http:', 'https:'].includes(new URL(valor).protocol);
  } catch {
    return false;
  }
}

function validarAnimal(req, res, next) {
  const dados = req.body;
  if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
    return res.status(400).json({ erro: 'Envie os dados do animal em JSON.' });
  }

  const erros = [];
  for (const campo of TEXTOS) {
    if (typeof dados[campo] !== 'string' || !dados[campo].trim()) {
      erros.push(`O campo "${campo}" é obrigatório.`);
    }
  }
  if (!ESPECIES.includes(dados.especie)) {
    erros.push(`O campo "especie" deve ser: ${ESPECIES.join(', ')}.`);
  }
  if (!SEXOS.includes(dados.sexo)) {
    erros.push(`O campo "sexo" deve ser: ${SEXOS.join(', ')}.`);
  }
  if (!Number.isFinite(dados.idade) || dados.idade < 0) {
    erros.push('O campo "idade" deve ser um número maior ou igual a 0.');
  }
  // A imagem é opcional, mas se vier precisa ser um link.
  if (dados.imagem !== undefined && dados.imagem !== '' &&
      (typeof dados.imagem !== 'string' || !urlValida(dados.imagem))) {
    erros.push('O campo "imagem" deve ser uma URL começando com http:// ou https://.');
  }

  if (erros.length) return res.status(400).json({ erro: 'Dados inválidos.', detalhes: erros });
  next();
}

module.exports = validarAnimal;
