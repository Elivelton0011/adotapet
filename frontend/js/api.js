/* ==========================================================
   AdotaPet — comunicação com a API (fetch nativo)
   Todas as páginas usam estas funções para falar com o back-end.
   ========================================================== */

// Quando o front é servido pelo próprio Express (http://localhost:3000),
// a API está no mesmo endereço. Se o HTML for aberto direto do disco
// (file://), usamos o endereço padrão do servidor.
const API_URL = window.location.protocol === 'file:' ? 'http://localhost:3000' : '';

/* ---------- Sessão do usuário ----------
   O navegador guarda apenas o token de login e os dados públicos do usuário
   devolvidos pelo POST /login. Animais, usuários e solicitações continuam
   sempre nos arquivos JSON do servidor. */
const Sessao = {
  salvar(token, usuario) {
    localStorage.setItem('adotapet_token', token);
    localStorage.setItem('adotapet_usuario', JSON.stringify(usuario));
  },
  token() {
    return localStorage.getItem('adotapet_token');
  },
  usuario() {
    try {
      return JSON.parse(localStorage.getItem('adotapet_usuario'));
    } catch {
      return null;
    }
  },
  logado() {
    return Boolean(this.token() && this.usuario());
  },
  sair() {
    localStorage.removeItem('adotapet_token');
    localStorage.removeItem('adotapet_usuario');
  },
};

/* ---------- Erro padronizado da API ---------- */
class ErroApi extends Error {
  constructor(status, corpo) {
    super((corpo && corpo.erro) || 'Não foi possível concluir a operação.');
    this.status = status;
    this.detalhes = (corpo && corpo.detalhes) || [];
  }
}

/**
 * Faz uma requisição à API.
 * @param {string} caminho   ex.: "/animais"
 * @param {object} opcoes    { metodo, corpo, autenticado }
 */
async function requisicao(caminho, { metodo = 'GET', corpo, autenticado = false } = {}) {
  const cabecalhos = {};
  if (corpo !== undefined) cabecalhos['Content-Type'] = 'application/json';
  if (autenticado) cabecalhos.Authorization = `Bearer ${Sessao.token()}`;

  let resposta;
  try {
    resposta = await fetch(API_URL + caminho, {
      method: metodo,
      headers: cabecalhos,
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    throw new ErroApi(0, { erro: 'Não foi possível conectar ao servidor. Verifique se o back-end está rodando.' });
  }

  // 204 (exclusão) não tem corpo.
  if (resposta.status === 204) return null;

  let dados = null;
  try {
    dados = await resposta.json();
  } catch {
    dados = null;
  }

  if (!resposta.ok) {
    // Token ausente, inválido ou expirado: encerra a sessão e pede novo login.
    if (resposta.status === 401 && autenticado) {
      Sessao.sair();
      const voltar = encodeURIComponent(window.location.pathname + window.location.search + window.location.hash);
      const prefixo = window.location.pathname.includes('/pages/') ? '' : 'pages/';
      window.location.href = `${prefixo}login.html?expirou=1&voltar=${voltar}`;
    }
    throw new ErroApi(resposta.status, dados);
  }
  return dados;
}

/* ---------- Rotas da API ---------- */
const Api = {
  // Animais
  listarAnimais: (status) => requisicao(status ? `/animais?status=${encodeURIComponent(status)}` : '/animais'),
  buscarAnimal: (id) => requisicao(`/animais/${id}`),
  cadastrarAnimal: (dados) => requisicao('/animais', { metodo: 'POST', corpo: dados, autenticado: true }),
  editarAnimal: (id, dados) => requisicao(`/animais/${id}`, { metodo: 'PUT', corpo: dados, autenticado: true }),
  excluirAnimal: (id) => requisicao(`/animais/${id}`, { metodo: 'DELETE', autenticado: true }),

  // Usuários
  cadastrarUsuario: (dados) => requisicao('/usuarios', { metodo: 'POST', corpo: dados }),
  login: (dados) => requisicao('/login', { metodo: 'POST', corpo: dados }),

  // Interesses
  interessesRecebidos: () => requisicao('/interesses', { autenticado: true }),
  meusInteresses: () => requisicao('/interesses/meus', { autenticado: true }),
  demonstrarInteresse: (dados) => requisicao('/interesses', { metodo: 'POST', corpo: dados, autenticado: true }),
  responderInteresse: (id, status) => requisicao(`/interesses/${id}`, { metodo: 'PUT', corpo: { status }, autenticado: true }),
};
