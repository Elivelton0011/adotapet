/* ==========================================================
   AdotaPet — página inicial
   Busca os animais na API e mostra alguns disponíveis.
   ========================================================== */

async function carregarDestaques() {
  const lista = document.getElementById('lista-destaques');
  lista.innerHTML = htmlCarregando('Buscando animais...');

  try {
    const animais = await Api.listarAnimais();
    const disponiveis = animais.filter((a) => a.status === 'disponivel');

    document.getElementById('total-disponiveis').textContent = disponiveis.length;
    document.getElementById('total-adotados').textContent = animais.filter((a) => a.status === 'adotado').length;

    if (!disponiveis.length) {
      lista.innerHTML = htmlVazio('Nenhum animal disponível no momento. Volte em breve!');
      return;
    }
    // Mostra os mais recentes primeiro (maior id).
    lista.innerHTML = disponiveis
      .sort((a, b) => b.id - a.id)
      .slice(0, 4)
      .map(cardAnimal)
      .join('');
  } catch (erro) {
    lista.innerHTML = htmlVazio(erro.message, 'i-fechar');
  }
}

document.addEventListener('DOMContentLoaded', carregarDestaques);
