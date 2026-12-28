const db = require('../services/jsonService');
const { gerarHash, conferirSenha } = require('../services/senhaService');
const { criarToken } = require('../services/tokenService');

const ARQUIVO = 'usuarios.json';
const semSenha = ({ senha, ...usuario }) => usuario;

async function cadastrar(req, res) {
  const email = req.body.email.trim().toLowerCase();
  const senha = await gerarHash(req.body.senha);

  // A checagem de e-mail fica dentro da fila para evitar cadastros duplicados simultâneos.
  const novo = await db.atualizar(ARQUIVO, (usuarios) => {
    if (usuarios.some((u) => u.email === email)) return null;
    const usuario = {
      id: db.proximoId(usuarios),
      nome: req.body.nome.trim(),
      email,
      senha,
      dataCadastro: new Date().toISOString(),
    };
    usuarios.push(usuario);
    return usuario;
  });

  if (!novo) return res.status(409).json({ erro: 'E-mail já cadastrado.' });
  res.status(201).json(semSenha(novo));
}

async function login(req, res) {
  const email = req.body.email.trim().toLowerCase();
  const usuario = (await db.ler(ARQUIVO)).find((u) => u.email === email);
  // Mesma mensagem nos dois casos: não revela se o e-mail existe.
  if (!usuario || !(await conferirSenha(req.body.senha, usuario.senha))) {
    return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
  }
  res.json({ token: criarToken(usuario.id), usuario: semSenha(usuario) });
}

module.exports = { cadastrar, login };
