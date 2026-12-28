/* ==========================================================
   AdotaPet — cadastro de usuário (POST /usuarios)
   As regras abaixo são as mesmas do middleware validarUsuario.
   ========================================================== */

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('form-cadastro');
  const alerta = document.getElementById('alerta');

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    esconderAlerta(alerta);
    limparCampos(form);

    const nome = form.elements.nome.value.trim();
    const email = form.elements.email.value.trim();
    const senha = form.elements.senha.value;
    const confirmar = form.elements.confirmar.value;

    let valido = true;
    if (nome.length < 3) valido = marcarCampo(form.elements.nome, 'Digite seu nome (mínimo de 3 caracteres).') && valido;
    if (!EMAIL_OK.test(email)) valido = marcarCampo(form.elements.email, 'Informe um e-mail válido.') && valido;
    if (senha.length < 6) valido = marcarCampo(form.elements.senha, 'A senha deve ter pelo menos 6 caracteres.') && valido;
    if (confirmar !== senha) valido = marcarCampo(form.elements.confirmar, 'As senhas não são iguais.') && valido;
    if (!valido) return;

    const botao = form.querySelector('button[type="submit"]');
    botao.disabled = true;
    botao.textContent = 'Criando conta...';

    try {
      await Api.cadastrarUsuario({ nome, email, senha });
      // Conta criada (201): leva para o login com o e-mail preenchido.
      window.location.href = `login.html?cadastro=1&email=${encodeURIComponent(email)}`;
    } catch (erro) {
      if (erro.status === 409) marcarCampo(form.elements.email, 'Este e-mail já está cadastrado.');
      mostrarAlerta(alerta, 'erro', erro.message, erro.detalhes);
      botao.disabled = false;
      botao.textContent = 'Criar conta';
    }
  });
});
