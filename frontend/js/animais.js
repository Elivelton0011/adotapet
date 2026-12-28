/* ==========================================================
   AdotaPet — explorar animais
   Busca GET /animais?status=disponivel uma vez e aplica a
   pesquisa e os filtros sobre a resposta da API.
   ========================================================== */

let animaisDisponiveis = [];
let carregado = false; // só filtra depois que a API respondeu

// Remove acentos e deixa minúsculo, para "luna" achar "Luna" e "felix" achar "Félix".
const normalizar = (texto) =>
  String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function aplicarFiltros() {
  if (!carregado) return;
  const form = document.getElementById('filtros');
  const busca = normalizar(form.elements.busca.value.trim());
  const especie = form.elements.especie.value;
  const porte = form.elements.porte.value;
  const sexo = form.elements.sexo.value;

  const resultado = animaisDisponiveis.filter((a) =>
    (!busca || normalizar(a.nome).includes(busca)) &&
    (!especie || a.especie === especie) &&
    (!porte || a.porte === porte) &&
    (!sexo || a.sexo === sexo)
  );

  const lista = document.getElementById('lista-animais');
  const contador = document.getElementById('contador');
  contador.textContent = resultado.length === 1 ? '1 animal encontrado' : `${resultado.length} animais encontrados`;

  lista.innerHTML = resultado.length
    ? resultado.map(cardAnimal).join('')
    : htmlVazio('Nenhum animal encontrado com esses filtros.', 'i-busca');

  // Mantém os filtros no endereço, para poder compartilhar a busca.
  const params = new URLSearchParams();
  ['busca', 'especie', 'porte', 'sexo'].forEach((campo) => {
    if (form.elements[campo].value) params.set(campo, form.elements[campo].value);
  });
  history.replaceState(null, '', params.toString() ? `?${params}` : window.location.pathname);
}

async function carregarAnimais() {
  const lista = document.getElementById('lista-animais');
  lista.innerHTML = htmlCarregando('Buscando animais disponíveis...');
  try {
    animaisDisponiveis = await Api.listarAnimais('disponivel');
    carregado = true;
    aplicarFiltros();
  } catch (erro) {
    document.getElementById('contador').textContent = '';
    lista.innerHTML = htmlVazio(erro.message, 'i-fechar');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('filtros');

  // Preenche os filtros vindos do endereço (ex.: animais.html?especie=gato).
  const params = new URLSearchParams(window.location.search);
  ['busca', 'especie', 'porte', 'sexo'].forEach((campo) => {
    if (params.get(campo)) form.elements[campo].value = params.get(campo);
  });

  form.addEventListener('input', aplicarFiltros);
  form.addEventListener('submit', (evento) => evento.preventDefault());
  // O "reset" limpa os campos depois do evento, então esperamos um instante.
  form.addEventListener('reset', () => setTimeout(aplicarFiltros, 0));

  carregarAnimais();
});
