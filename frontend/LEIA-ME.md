# AdotaPet — Front-end

HTML5, CSS3 e JavaScript puro. Todas as operações usam `fetch()` na API do back-end.

## Como usar
1. Coloque esta pasta `frontend/` ao lado da pasta `backend/` (o `server.js` já serve `../frontend`).
2. No back-end: `npm install` e `npm start`.
3. Abra http://localhost:3000

Se abrir o HTML direto do disco (file://), o front usa a API em http://localhost:3000.

## Estrutura
- `index.html` — página inicial
- `pages/animais.html` — explorar, com busca e filtros (espécie, porte, sexo)
- `pages/animal.html?id=N` — detalhes e "Tenho interesse em adotar"
- `pages/login.html` e `pages/cadastro.html`
- `pages/dashboard.html` — visão geral, meus animais, cadastrar/editar, solicitações recebidas e enviadas, perfil
- `css/style.css` (global), `css/paginas.css` (páginas públicas), `css/dashboard.css`
- `js/api.js` — todas as chamadas à API e a sessão (token)
- `js/ui.js` — funções de interface compartilhadas
- `js/<página>.js` — um arquivo por página
- `assets/icons/` — ícones SVG próprios; `assets/images/sem-foto.svg`
- `imagens/` — fotos dos animais de exemplo (usadas pelo `animais.json`)

## Rotas usadas
GET /animais, GET /animais?status=disponivel, GET /animais/:id, POST/PUT/DELETE /animais/:id,
POST /usuarios, POST /login, GET /interesses, GET /interesses/meus, POST /interesses, PUT /interesses/:id.

O navegador guarda só o token de login e o nome/e-mail do usuário. Todos os dados ficam nos JSON do servidor.
