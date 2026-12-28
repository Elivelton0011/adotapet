/* ==========================================================
   AdotaPet — dashboard do usuário logado
   Cada seção do menu lateral é mostrada conforme o "#" do endereço:
   #visao, #meus, #cadastrar, #editar-ID, #recebidas, #enviadas, #perfil
   ========================================================== */

// Protege a página: sem login, manda para a tela de entrar.
if (!Sessao.logado()) {
  const voltar = encodeURIComponent(window.location.pathname + window.location.hash);
  window.location.replace(`login.html?voltar=${voltar}`);
}

const usuario = Sessao.usuario() || {};

// Dados vindos da API (recarregados depois de cada alteração).
const dados = { meusAnimais: [], recebidas: [], enviadas: [] };
let filtroRecebidas = 'pendente';
let animalEmEdicao = null;

const $ = (id) => document.getElementById(id);

/* ---------- Carregamento ---------- */
async function carregarDados() {
  const [animais, recebidas, enviadas] = await Promise.all([
    Api.listarAnimais(),
    Api.interessesRecebidos(),
    Api.meusInteresses(),
  ]);
  // O responsável é identificado pelo "responsavelId" gravado pelo back-end.
  dados.meusAnimais = animais.filter((a) => a.responsavelId === usuario.id).sort((a, b) => b.id - a.id);
  dados.recebidas = recebidas.sort((a, b) => new Date(b.dataSolicitacao) - new Date(a.dataSolicitacao));
  dados.enviadas = enviadas.sort((a, b) => new Date(b.dataSolicitacao) - new Date(a.dataSolicitacao));
}

function atualizarTudo() {
  renderizarResumo();
  renderizarMeus();
  renderizarRecebidas();
  renderizarEnviadas();
  renderizarPerfil();
}

async function recarregar() {
  try {
    await carregarDados();
    atualizarTudo();
  } catch (erro) {
    avisar(erro.message, 'erro');
  }
}

/* ---------- Visão geral ---------- */
function renderizarResumo() {
  const pendentes = dados.recebidas.filter((i) => i.status === 'pendente');
  $('r-total').textContent = dados.meusAnimais.length;
  $('r-disponiveis').textContent = dados.meusAnimais.filter((a) => a.status === 'disponivel').length;
  $('r-recebidas').textContent = dados.recebidas.length;
  $('r-pendentes').textContent = pendentes.length;
  $('contagem-pendentes').textContent = pendentes.length || '';

  $('lista-pendentes-resumo').innerHTML = pendentes.length
    ? pendentes.slice(0, 3).map(itemRecebida).join('')
    : htmlVazio('Nenhuma solicitação esperando resposta.', 'i-check');
}

/* ---------- Meus animais ---------- */
function renderizarMeus() {
  const lista = $('lista-meus');
  if (!dados.meusAnimais.length) {
    lista.innerHTML = htmlVazio('Você ainda não cadastrou nenhum animal.');
    return;
  }
  lista.innerHTML = dados.meusAnimais
    .map((a) => {
      const pedidos = dados.recebidas.filter((i) => i.animalId === a.id && i.status === 'pendente').length;
      return `
        <div class="item">
          <img src="${esc(urlImagem(a.imagem))}" alt="" onerror="this.onerror=null;this.src='${IMAGEM_PADRAO}'">
          <div>
            <h3>${esc(a.nome)} <span class="badge badge-${esc(a.status)}">${esc(rotulo('status', a.status))}</span></h3>
            <p>${esc(rotulo('especie', a.especie))} · ${esc(a.raca)} · ${esc(textoIdade(a.idade))} · ${esc(a.localizacao)}</p>
            ${pedidos ? `<p style="color:var(--verde-escuro);font-weight:600;margin-top:4px">${pedidos} solicitação(ões) pendente(s)</p>` : ''}
          </div>
          <div class="item-acoes">
            <a class="btn btn-claro btn-pequeno" href="animal.html?id=${a.id}">Ver</a>
            <a class="btn btn-secundario btn-pequeno" href="#editar-${a.id}"><i class="icone i-editar"></i>Editar</a>
            <button class="btn btn-perigo btn-pequeno" type="button" data-excluir="${a.id}"><i class="icone i-lixeira"></i>Excluir</button>
          </div>
        </div>`;
    })
    .join('');
}

async function excluirAnimal(id) {
  const animal = dados.meusAnimais.find((a) => a.id === id);
  if (!animal) return;
  const ok = confirm(`Excluir o anúncio de ${animal.nome}? As solicitações deste animal também serão removidas.`);
  if (!ok) return;
  try {
    await Api.excluirAnimal(id); // 204
    avisar(`${animal.nome} foi removido.`);
    await recarregar();
  } catch (erro) {
    avisar(erro.message, 'erro');
  }
}

/* ---------- Formulário de animal (cadastrar e editar) ---------- */
function prepararFormulario(animal) {
  const form = $('form-animal');
  form.reset();
  limparCampos(form);
  esconderAlerta($('alerta-animal'));
  animalEmEdicao = animal || null;

  $('titulo-form').textContent = animal ? `Editar ${animal.nome}` : 'Cadastrar animal';
  $('subtitulo-form').textContent = animal ? 'Altere os dados e salve.' : 'Preencha os dados do animal que procura um lar.';
  $('botao-salvar').textContent = animal ? 'Salvar alterações' : 'Cadastrar animal';
  $('campo-status').hidden = !animal;

  if (animal) {
    ['nome', 'especie', 'raca', 'idade', 'porte', 'sexo', 'localizacao', 'descricao', 'imagem', 'status'].forEach((campo) => {
      form.elements[campo].value = animal[campo] ?? '';
    });
  }
  atualizarPrevia();
}

function atualizarPrevia() {
  const valor = $('a-imagem').value.trim();
  $('previa-imagem').src = valor ? urlImagem(valor) : IMAGEM_PADRAO;
}

function urlValida(valor) {
  try {
    return ['http:', 'https:'].includes(new URL(valor).protocol);
  } catch {
    return false;
  }
}

// Mesmas regras dos middlewares validarAnimal e validarPorte.
function lerFormulario(form) {
  limparCampos(form);
  let valido = true;
  const corpo = {};

  ['nome', 'raca', 'localizacao', 'descricao'].forEach((campo) => {
    corpo[campo] = form.elements[campo].value.trim();
    if (!corpo[campo]) valido = marcarCampo(form.elements[campo], 'Campo obrigatório.') && valido;
  });
  ['especie', 'porte', 'sexo'].forEach((campo) => {
    corpo[campo] = form.elements[campo].value;
    if (!corpo[campo]) valido = marcarCampo(form.elements[campo], 'Selecione uma opção.') && valido;
  });

  const idade = form.elements.idade.value.trim();
  corpo.idade = Number(idade);
  if (idade === '' || !Number.isInteger(corpo.idade) || corpo.idade < 0) {
    valido = marcarCampo(form.elements.idade, 'Informe a idade em anos (número inteiro, 0 ou mais).') && valido;
  }

  // Imagem: na edição, só enviamos se o usuário mudou o campo.
  // (Fotos de exemplo ficam salvas como "/imagens/..." e não são URLs completas.)
  const imagem = form.elements.imagem.value.trim();
  const imagemMudou = !animalEmEdicao || imagem !== (animalEmEdicao.imagem || '');
  if (imagemMudou) {
    if (imagem && !urlValida(imagem)) {
      valido = marcarCampo(form.elements.imagem, 'Use um link que comece com http:// ou https://.') && valido;
    }
    corpo.imagem = imagem;
  }

  if (animalEmEdicao) corpo.status = form.elements.status.value;
  return valido ? corpo : null;
}

async function salvarAnimal(evento) {
  evento.preventDefault();
  const form = evento.target;
  const alerta = $('alerta-animal');
  esconderAlerta(alerta);

  const corpo = lerFormulario(form);
  if (!corpo) {
    mostrarAlerta(alerta, 'erro', 'Confira os campos destacados.');
    return;
  }

  const botao = $('botao-salvar');
  botao.disabled = true;
  try {
    if (animalEmEdicao) {
      const salvo = await Api.editarAnimal(animalEmEdicao.id, corpo);
      avisar(`${salvo.nome} foi atualizado.`);
    } else {
      const novo = await Api.cadastrarAnimal(corpo); // 201
      avisar(`${novo.nome} foi cadastrado e já aparece para adoção.`);
    }
    await recarregar();
    window.location.hash = '#meus';
  } catch (erro) {
    mostrarAlerta(alerta, 'erro', erro.message, erro.detalhes);
  } finally {
    botao.disabled = false;
  }
}

/* ---------- Solicitações recebidas ---------- */
function itemRecebida(i) {
  const animal = i.animal || { nome: 'Animal removido' };
  const solicitante = i.solicitante || { nome: 'Usuário', email: '' };
  const acoes = i.status === 'pendente'
    ? `<div class="item-acoes">
         <button class="btn btn-primario btn-pequeno" type="button" data-responder="${i.id}" data-status="aceito"><i class="icone i-check"></i>Aceitar</button>
         <button class="btn btn-perigo btn-pequeno" type="button" data-responder="${i.id}" data-status="recusado"><i class="icone i-fechar"></i>Recusar</button>
       </div>`
    : '<div></div>';
  return `
    <div class="item">
      <img src="${esc(urlImagem(animal.imagem))}" alt="" onerror="this.onerror=null;this.src='${IMAGEM_PADRAO}'">
      <div>
        <h3>${esc(solicitante.nome)} quer adotar ${esc(animal.nome)} <span class="badge badge-${esc(i.status)}">${esc(rotulo('status', i.status))}</span></h3>
        <p>${solicitante.email ? `<a href="mailto:${esc(solicitante.email)}">${esc(solicitante.email)}</a> · ` : ''}${esc(formatarData(i.dataSolicitacao))}</p>
        <div class="mensagem">${esc(i.mensagem)}</div>
      </div>
      ${acoes}
    </div>`;
}

function renderizarRecebidas() {
  const lista = $('lista-recebidas');
  const filtradas = dados.recebidas.filter((i) => {
    if (filtroRecebidas === 'pendente') return i.status === 'pendente';
    if (filtroRecebidas === 'respondidas') return i.status !== 'pendente';
    return true;
  });
  lista.innerHTML = filtradas.length
    ? filtradas.map(itemRecebida).join('')
    : htmlVazio(filtroRecebidas === 'pendente' ? 'Nenhuma solicitação pendente.' : 'Nenhuma solicitação por aqui.', 'i-mensagem');
}

async function responder(id, status) {
  const interesse = dados.recebidas.find((i) => i.id === id);
  if (!interesse) return;
  const nomeAnimal = interesse.animal ? interesse.animal.nome : 'o animal';
  const pergunta = status === 'aceito'
    ? `Aceitar a solicitação? ${nomeAnimal} será marcado como adotado e as outras solicitações pendentes dele serão recusadas.`
    : 'Recusar esta solicitação?';
  if (!confirm(pergunta)) return;

  try {
    await Api.responderInteresse(id, status);
    avisar(status === 'aceito' ? `Adoção de ${nomeAnimal} concluída!` : 'Solicitação recusada.');
    await recarregar();
  } catch (erro) {
    // 409 = já respondida, 403 = não é o responsável
    avisar(erro.message, 'erro');
  }
}

/* ---------- Minhas solicitações ---------- */
function renderizarEnviadas() {
  const lista = $('lista-enviadas');
  if (!dados.enviadas.length) {
    lista.innerHTML = htmlVazio('Você ainda não demonstrou interesse em nenhum animal.', 'i-coracao');
    return;
  }
  const situacao = {
    pendente: 'Aguardando a resposta do responsável.',
    aceito: 'O responsável aceitou! Ele vai entrar em contato pelo seu e-mail.',
    recusado: 'O responsável escolheu outra família desta vez.',
  };
  lista.innerHTML = dados.enviadas
    .map((i) => {
      const animal = i.animal || { nome: 'Animal removido' };
      return `
        <div class="item">
          <img src="${esc(urlImagem(animal.imagem))}" alt="" onerror="this.onerror=null;this.src='${IMAGEM_PADRAO}'">
          <div>
            <h3>${esc(animal.nome)} <span class="badge badge-${esc(i.status)}">${esc(rotulo('status', i.status))}</span></h3>
            <p>${esc(situacao[i.status] || '')} · Enviada em ${esc(formatarData(i.dataSolicitacao))}</p>
            <div class="mensagem">${esc(i.mensagem)}</div>
          </div>
          <div class="item-acoes">
            ${i.animal ? `<a class="btn btn-claro btn-pequeno" href="animal.html?id=${i.animal.id}">Ver animal</a>` : ''}
          </div>
        </div>`;
    })
    .join('');
}

/* ---------- Perfil ---------- */
function renderizarPerfil() {
  $('perfil-avatar').textContent = iniciais(usuario.nome);
  $('perfil-nome').textContent = usuario.nome || '';
  $('perfil-email').textContent = usuario.email || '';
  $('perfil-data').textContent = usuario.dataCadastro ? formatarData(usuario.dataCadastro) : '—';
  $('perfil-animais').textContent = dados.meusAnimais.length;
  $('perfil-enviadas').textContent = dados.enviadas.length;
}

/* ---------- Navegação entre seções ---------- */
function mostrarSecao() {
  const hash = window.location.hash.replace('#', '') || 'visao';
  let secao = hash;

  const edicao = hash.match(/^editar-(\d+)$/);
  if (edicao) {
    const animal = dados.meusAnimais.find((a) => a.id === Number(edicao[1]));
    if (!animal) {
      avisar('Animal não encontrado entre os seus anúncios.', 'erro');
      window.location.hash = '#meus';
      return;
    }
    secao = 'cadastrar';
    prepararFormulario(animal);
  } else if (hash === 'cadastrar') {
    prepararFormulario(null);
  }

  if (!$(`secao-${secao}`)) secao = 'visao';
  document.querySelectorAll('.secao-painel').forEach((s) => { s.hidden = s.id !== `secao-${secao}`; });
  document.querySelectorAll('[data-secao]').forEach((link) => {
    link.classList.toggle('ativo', link.dataset.secao === secao);
  });
  fecharSidebar();
  window.scrollTo(0, 0);
}

function fecharSidebar() {
  $('sidebar').classList.remove('aberta');
  document.querySelector('.fundo-sidebar').hidden = true;
}

/* ---------- Início ---------- */
document.addEventListener('DOMContentLoaded', async () => {
  if (!Sessao.logado()) return;

  // Dados do usuário (vindos do login)
  const primeiroNome = (usuario.nome || '').split(' ')[0];
  $('saudacao').textContent = primeiroNome ? `Olá, ${primeiroNome}!` : 'Olá!';
  $('mini-avatar').textContent = iniciais(usuario.nome);
  $('mini-nome').textContent = usuario.nome || '';
  $('mini-email').textContent = usuario.email || '';

  // Menu lateral no celular
  document.querySelector('.botao-sidebar').addEventListener('click', () => {
    $('sidebar').classList.add('aberta');
    document.querySelector('.fundo-sidebar').hidden = false;
  });
  document.querySelector('.fundo-sidebar').addEventListener('click', fecharSidebar);

  $('botao-sair').addEventListener('click', () => {
    Sessao.sair();
    window.location.href = '../index.html';
  });

  // Ações nas listas (delegação de eventos)
  document.addEventListener('click', (evento) => {
    const excluir = evento.target.closest('[data-excluir]');
    if (excluir) excluirAnimal(Number(excluir.dataset.excluir));

    const resposta = evento.target.closest('[data-responder]');
    if (resposta) responder(Number(resposta.dataset.responder), resposta.dataset.status);

    const aba = evento.target.closest('#abas-recebidas [data-filtro]');
    if (aba) {
      filtroRecebidas = aba.dataset.filtro;
      document.querySelectorAll('#abas-recebidas button').forEach((b) => b.classList.toggle('ativo', b === aba));
      renderizarRecebidas();
    }
  });

  $('form-animal').addEventListener('submit', salvarAnimal);
  $('a-imagem').addEventListener('input', atualizarPrevia);
  $('previa-imagem').addEventListener('error', (e) => { e.target.src = IMAGEM_PADRAO; });

  // Mostra "carregando" enquanto a API responde.
  ['lista-meus', 'lista-recebidas', 'lista-enviadas', 'lista-pendentes-resumo'].forEach((id) => {
    $(id).innerHTML = htmlCarregando();
  });

  await recarregar();
  window.addEventListener('hashchange', mostrarSecao);
  mostrarSecao();
});
