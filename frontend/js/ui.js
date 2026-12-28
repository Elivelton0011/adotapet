/* ==========================================================
   AdotaPet — funções de interface reutilizadas pelas páginas
   ========================================================== */

// Estamos dentro de /pages/? Usado para montar links relativos.
const EM_PAGES = window.location.pathname.includes('/pages/');
const caminhoPagina = (pagina) => (EM_PAGES ? '' : 'pages/') + pagina;
const caminhoInicio = () => (EM_PAGES ? '../index.html' : 'index.html');
const IMAGEM_PADRAO = (EM_PAGES ? '../' : '') + 'assets/images/sem-foto.svg';

/* ---------- Textos amigáveis para os valores da API ---------- */
const ROTULOS = {
  especie: { cachorro: 'Cachorro', gato: 'Gato', outro: 'Outro' },
  porte: { pequeno: 'Pequeno', medio: 'Médio', grande: 'Grande' },
  sexo: { macho: 'Macho', femea: 'Fêmea' },
  status: { disponivel: 'Disponível', adotado: 'Adotado', pendente: 'Pendente', aceito: 'Aceita', recusado: 'Recusada' },
};
const rotulo = (tipo, valor) => (ROTULOS[tipo] && ROTULOS[tipo][valor]) || valor || '—';

const textoIdade = (idade) => {
  const n = Number(idade);
  if (!Number.isFinite(n)) return '—';
  if (n === 0) return 'Menos de 1 ano';
  return n === 1 ? '1 ano' : `${n} anos`;
};

/* Escapa texto antes de colocar em HTML (evita que dados digitados
   por usuários virem código na página). */
function esc(valor) {
  return String(valor ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Imagens salvas como "/imagens/..." vêm do próprio servidor.
function urlImagem(imagem) {
  if (!imagem) return IMAGEM_PADRAO;
  if (imagem.startsWith('/')) return API_URL + imagem;
  return imagem;
}

const iniciais = (nome) =>
  String(nome || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

const formatarData = (iso) => {
  const data = new Date(iso);
  return Number.isNaN(data.getTime())
    ? '—'
    : data.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
};

/* ---------- Card de animal ---------- */
function cardAnimal(animal, indice = 0) {
  return `
    <article class="card-animal" style="animation-delay:${Math.min(indice, 8) * 60}ms">
      <div class="foto">
        <img src="${esc(urlImagem(animal.imagem))}" alt="Foto de ${esc(animal.nome)}" loading="lazy"
             onerror="this.onerror=null;this.src='${IMAGEM_PADRAO}'">
      </div>
      <div class="corpo">
        <h3>${esc(animal.nome)}</h3>
        <div class="etiquetas">
          <span class="etiqueta">${esc(rotulo('especie', animal.especie))}</span>
          <span class="etiqueta">${esc(textoIdade(animal.idade))}</span>
          <span class="etiqueta">Porte ${esc(rotulo('porte', animal.porte).toLowerCase())}</span>
        </div>
        <span class="local"><i class="icone i-local"></i>${esc(animal.localizacao)}</span>
        <a class="btn btn-secundario btn-pequeno" href="${caminhoPagina(`animal.html?id=${encodeURIComponent(animal.id)}`)}">Ver detalhes</a>
      </div>
    </article>`;
}

/* ---------- Estados de lista ---------- */
const htmlCarregando = (texto = 'Carregando...') =>
  `<div class="estado"><span class="carregando"></span><p>${esc(texto)}</p></div>`;
const htmlVazio = (texto, icone = 'i-pata') =>
  `<div class="estado"><i class="icone ${icone}"></i><p>${esc(texto)}</p></div>`;

/* ---------- Mensagens ---------- */
function mostrarAlerta(elemento, tipo, mensagem, detalhes = []) {
  elemento.className = `alerta alerta-${tipo}`;
  elemento.innerHTML = esc(mensagem) + (detalhes.length ? `<ul>${detalhes.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : '');
  elemento.hidden = false;
}
const esconderAlerta = (elemento) => { elemento.hidden = true; };

function avisar(mensagem, tipo = 'sucesso') {
  let caixa = document.querySelector('.avisos');
  if (!caixa) {
    caixa = document.createElement('div');
    caixa.className = 'avisos';
    caixa.setAttribute('role', 'status');
    document.body.appendChild(caixa);
  }
  const aviso = document.createElement('div');
  aviso.className = `aviso aviso-${tipo}`;
  aviso.textContent = mensagem;
  caixa.appendChild(aviso);
  setTimeout(() => aviso.remove(), 4000);
}

/* ---------- Validação de campos no navegador ----------
   (o back-end valida de novo; aqui é só para ajudar o usuário) */
function marcarCampo(input, mensagem) {
  const campo = input.closest('.campo');
  const span = campo && campo.querySelector('.erro-campo');
  if (campo) campo.classList.toggle('invalido', Boolean(mensagem));
  if (span) span.textContent = mensagem || '';
  return !mensagem;
}

function limparCampos(form) {
  form.querySelectorAll('.campo').forEach((c) => c.classList.remove('invalido'));
  form.querySelectorAll('.erro-campo').forEach((s) => { s.textContent = ''; });
}

/* ---------- Cabeçalho das páginas públicas ---------- */
function iniciarCabecalho() {
  const botao = document.querySelector('.botao-menu');
  const menu = document.querySelector('.menu');
  if (botao && menu) {
    botao.addEventListener('click', () => {
      const aberto = menu.classList.toggle('aberto');
      botao.setAttribute('aria-expanded', aberto);
    });
  }

  // Mostra "Entrar/Criar conta" ou "Meu painel/Sair" conforme o login.
  const logado = Sessao.logado();
  document.querySelectorAll('[data-deslogado]').forEach((el) => { el.hidden = logado; });
  document.querySelectorAll('[data-logado]').forEach((el) => { el.hidden = !logado; });
  document.querySelectorAll('[data-sair]').forEach((el) =>
    el.addEventListener('click', (evento) => {
      evento.preventDefault();
      Sessao.sair();
      window.location.href = caminhoInicio();
    })
  );

  const ano = document.querySelector('[data-ano]');
  if (ano) ano.textContent = new Date().getFullYear();
}

document.addEventListener('DOMContentLoaded', iniciarCabecalho);
