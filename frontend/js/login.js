/* ==========================================================
   AdotaPet — login (POST /login)
   ========================================================== */

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Só aceita voltar para páginas do próprio site (evita redirecionar para fora).
function destinoAposLogin() {
  const voltar = new URLSearchParams(window.location.search).get('voltar');
  if (voltar && voltar.startsWith('/') && !voltar.startsWith('//')) return voltar;
  return 'dashboard.html';
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('form-login');
  const alerta = document.getElementById('alerta');
  const params = new URLSearchParams(window.location.search);

  if (params.get('expirou')) {
    mostrarAlerta(alerta, 'erro', 'Sua sessão terminou. Entre novamente para continuar.');
  } else if (params.get('cadastro')) {
    mostrarAlerta(alerta, 'sucesso', 'Conta criada com sucesso! Agora é só entrar.');
  }
  if (params.get('email')) form.elements.email.value = params.get('email');

  // Quem já está logado vai direto para o painel.
  if (Sessao.logado() && !params.get('expirou')) {
    window.location.href = destinoAposLogin();
    return;
  }

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    esconderAlerta(alerta);
    limparCampos(form);

    const email = form.elements.email.value.trim();
    const senha = form.elements.senha.value;

    let valido = true;
    if (!EMAIL_VALIDO.test(email)) valido = marcarCampo(form.elements.email, 'Informe um e-mail válido.') && valido;
    if (!senha) valido = marcarCampo(form.elements.senha, 'Informe sua senha.') && valido;
    if (!valido) return;

    const botao = form.querySelector('button[type="submit"]');
    botao.disabled = true;
    botao.textContent = 'Entrando...';

    try {
      const { token, usuario } = await Api.login({ email, senha });
      Sessao.salvar(token, usuario);
      window.location.href = destinoAposLogin();
    } catch (erro) {
      // 401 = e-mail ou senha errados; a API devolve a mensagem pronta.
      mostrarAlerta(alerta, 'erro', erro.message, erro.detalhes);
      botao.disabled = false;
      botao.textContent = 'Entrar';
    }
  });
});
