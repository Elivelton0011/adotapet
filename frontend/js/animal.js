/* ==========================================================
   AdotaPet — detalhes do animal (GET /animais/:id)
   e envio de interesse (POST /interesses)
   ========================================================== */

let animalAtual = null;

const idDaUrl = () => new URLSearchParams(window.location.search).get('id');

// Informações do responsável.
// A rota GET /animais/:id devolve "responsavel" com id e nome (sem e-mail).
function htmlResponsavel(animal, usuario) {
  const ehMeu = usuario && usuario.id === animal.responsavelId;
  const nomeDono = animal.responsavel ? animal.responsavel.nome : `Anunciante nº ${animal.responsavelId}`;
  const nome = ehMeu ? usuario.nome : nomeDono;
  const texto = ehMeu
    ? 'Este anúncio é seu.'
    : 'O contato é liberado pelo responsável depois que ele aceita sua solicitação.';
  return `
    <div class="responsavel">
      <span class="avatar">${esc(iniciais(nome))}</span>
      <div><small>Responsável pelo anúncio</small><strong>${esc(nome)}</strong><small>${esc(texto)}</small></div>
    </div>`;
}

// Decide qual botão mostrar conforme a situação.
function htmlAcao(animal, usuario, minhaSolicitacao) {
  if (animal.status !== 'disponivel') {
    return '<button class="btn btn-primario btn-bloco" disabled>Este animal já foi adotado</button>';
  }
  if (!usuario) {
    const voltar = encodeURIComponent(window.location.pathname + window.location.search);
    return `<a class="btn btn-primario btn-bloco" href="login.html?voltar=${voltar}"><i class="icone i-coracao"></i>Entre para demonstrar interesse</a>`;
  }
  if (usuario.id === animal.responsavelId) {
    return `<a class="btn btn-secundario btn-bloco" href="dashboard.html#editar-${animal.id}"><i class="icone i-editar"></i>Gerenciar no painel</a>`;
  }
  if (minhaSolicitacao) {
    return `<a class="btn btn-claro btn-bloco" href="dashboard.html#enviadas">Solicitação ${esc(rotulo('status', minhaSolicitacao.status).toLowerCase())} · ver no painel</a>`;
  }
  return '<button class="btn btn-primario btn-bloco" id="botao-interesse"><i class="icone i-coracao"></i>Tenho interesse em adotar</button>';
}

function renderizar(animal, minhaSolicitacao) {
  const usuario = Sessao.usuario();
  document.title = `${animal.nome} | AdotaPet`;
  document.getElementById('conteudo-animal').innerHTML = `
    <article class="detalhe">
      <div class="detalhe-foto">
        <img src="${esc(urlImagem(animal.imagem))}" alt="Foto de ${esc(animal.nome)}"
             onerror="this.onerror=null;this.src='${IMAGEM_PADRAO}'">
      </div>
      <div class="detalhe-info">
        <span class="badge badge-${esc(animal.status)}">${esc(rotulo('status', animal.status))}</span>
        <h1>${esc(animal.nome)}</h1>
        <span class="local"><i class="icone i-local"></i>${esc(animal.localizacao)}</span>

        <div class="ficha">
          <div><span>Espécie</span><strong>${esc(rotulo('especie', animal.especie))}</strong></div>
          <div><span>Raça</span><strong>${esc(animal.raca)}</strong></div>
          <div><span>Idade</span><strong>${esc(textoIdade(animal.idade))}</strong></div>
          <div><span>Porte</span><strong>${esc(rotulo('porte', animal.porte))}</strong></div>
          <div><span>Sexo</span><strong>${esc(rotulo('sexo', animal.sexo))}</strong></div>
        </div>

        <h2>Sobre ${esc(animal.nome)}</h2>
        <p class="descricao">${esc(animal.descricao)}</p>

        ${htmlResponsavel(animal, usuario)}
        ${htmlAcao(animal, usuario, minhaSolicitacao)}

        <p class="aviso-adocao"><i class="icone i-escudo"></i>
          Adoção é um compromisso para a vida toda. Converse com o responsável antes de buscar o animal.</p>
      </div>
    </article>`;

  const botao = document.getElementById('botao-interesse');
  if (botao) botao.addEventListener('click', abrirModal);
}

async function carregarAnimal() {
  const area = document.getElementById('conteudo-animal');
  const id = idDaUrl();
  if (!id) {
    area.innerHTML = `<div class="grade-animais">${htmlVazio('Nenhum animal foi escolhido.', 'i-busca')}</div>`;
    return;
  }
  area.innerHTML = `<div class="grade-animais">${htmlCarregando('Carregando animal...')}</div>`;

  try {
    animalAtual = await Api.buscarAnimal(id);

    // Se o usuário está logado, verifica se ele já pediu este animal.
    let minhaSolicitacao = null;
    if (Sessao.logado()) {
      try {
        const minhas = await Api.meusInteresses();
        minhaSolicitacao = minhas.find((i) => i.animalId === animalAtual.id) || null;
      } catch {
        minhaSolicitacao = null; // não impede de ver o animal
      }
    }
    renderizar(animalAtual, minhaSolicitacao);
  } catch (erro) {
    // 400 = id inválido (validarId), 404 = animal não existe
    area.innerHTML = `<div class="grade-animais">${htmlVazio(erro.message, 'i-fechar')}</div>`;
  }
}

/* ---------- Modal de interesse ---------- */
function abrirModal() {
  const modal = document.getElementById('modal-interesse');
  const form = document.getElementById('form-interesse');
  document.getElementById('nome-modal').textContent = animalAtual.nome;
  form.reset();
  limparCampos(form);
  esconderAlerta(document.getElementById('alerta-interesse'));
  document.getElementById('contador-mensagem').textContent = '0';
  modal.showModal();
  form.elements.mensagem.focus();
}

document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('modal-interesse');
  const form = document.getElementById('form-interesse');
  const alerta = document.getElementById('alerta-interesse');

  modal.querySelectorAll('[data-fechar]').forEach((b) => b.addEventListener('click', () => modal.close()));
  form.elements.mensagem.addEventListener('input', () => {
    document.getElementById('contador-mensagem').textContent = form.elements.mensagem.value.length;
  });

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    esconderAlerta(alerta);
    limparCampos(form);

    const mensagem = form.elements.mensagem.value.trim();
    if (!mensagem) {
      marcarCampo(form.elements.mensagem, 'Escreva uma mensagem para o responsável.');
      return;
    }

    const botao = form.querySelector('button[type="submit"]');
    botao.disabled = true;
    try {
      const nova = await Api.demonstrarInteresse({ animalId: animalAtual.id, mensagem });
      modal.close();
      avisar('Solicitação enviada! Acompanhe em "Minhas solicitações".');
      renderizar(animalAtual, nova);
    } catch (erro) {
      // 403 = próprio animal, 409 = duplicada ou indisponível (validarInteresse)
      mostrarAlerta(alerta, 'erro', erro.message, erro.detalhes);
    } finally {
      botao.disabled = false;
    }
  });

  carregarAnimal();
});
