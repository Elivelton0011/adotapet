# AdotaPet

Plataforma de **adoção responsável de animais**. Atividade final de Desenvolvimento Web (UEPB, Campus V).

## Tema

**Adoção de animais** — cadastro e divulgação de animais disponíveis para adoção, autenticação de usuários, gerenciamento de anúncios e controle de solicitações de interesse em adoção com regras de negócio exclusivas do tema.

## Integrantes

| # | Nome completo | Matrícula |
| - | ------------- | --------- |
| 1 | Elivelton Chaves De Luna | `202526510087` |
| 2 | Jessica Martins Fernandes | `2025206510037` |
| 3 | Lucas Cauã Barbosa Marçal | `2025206510109` |
| 4 | Lívia Karolyne Silva Ferreira Carvalho | `2025206510126` |
| 5 | Maria Livia Stelmann Vito de Araujo | `2025206510010` |
| 6 | Rennato Ayran dos Santos Ferreira | `2025206510063` |

## Tecnologias

- **Back-end:** Node.js (20+), Express 5, CORS, módulos nativos (`node:crypto` com `scrypt` e HMAC-SHA256, `node:fs`, `node:path`)
- **Persistência:** arquivos JSON em `backend/data/` (`animais.json`, `usuarios.json`, `interesses.json`)
- **Front-end:** HTML5, CSS3 e JavaScript puro (servido pelo próprio Express em `../frontend`)

## Como rodar o servidor

Requer **Node.js 20 ou superior**.

```bash
cd backend
npm install
npm start
```

> **Windows (PowerShell):** se o comando `npm` for bloqueado pela política de execução de scripts (`npm.ps1`), use:
> ```powershell
> cd backend
> npm.cmd start
> ```
> ou diretamente:
> ```powershell
> node server.js
> ```

O servidor inicia em: **http://localhost:3000**

- Teste rápido da API: `http://localhost:3000/status`
- Página inicial do front-end: `http://localhost:3000`
- Cadastro de usuários: `http://localhost:3000/pages/cadastro.html`
- Login: `http://localhost:3000/pages/login.html`

> **Observação:** sem a variável de ambiente `SEGREDO_TOKEN`, reiniciar o servidor invalida os tokens JWT/HMAC gerados anteriormente.

## Estrutura do projeto

```text
adotapet/
├── backend/
│   ├── controllers/        # Lógica das rotas (animais, usuários, interesses)
│   ├── data/               # Persistência em JSON (animais, usuarios, interesses)
│   ├── middlewares/        # Log, erros, autenticação e validações
│   ├── routes/             # Definição dos endpoints Express
│   ├── services/           # jsonService, senhaService (scrypt), tokenService (HMAC)
│   ├── package.json
│   └── server.js           # Ponto de entrada da aplicação
├── frontend/
│   ├── assets/             # Ícones SVG e imagem padrão sem foto
│   ├── css/                # Estilos globais, páginas públicas e dashboard
│   ├── imagens/            # Fotos dos animais de exemplo
│   ├── js/                 # Integração com a API (fetch) e lógica das páginas
│   ├── pages/              # animais, animal, cadastro, login, dashboard
│   └── index.html          # Página inicial
├── prints/                 # Roteiro e capturas de tela dos testes (Thunder Client)
└── README.md
```

## Rotas da API

### Status

| Método | Endpoint | Auth | Descrição |
| ------ | -------- | ---- | --------- |
| `GET` | `/status` | Não | Verifica se o servidor está online (`{ projeto, status }`) |

### Usuários e autenticação

| Método | Endpoint | Auth | Descrição |
| ------ | -------- | ---- | --------- |
| `POST` | `/usuarios` | Não | Cadastra usuário (`nome`, `email`, `senha` ≥ 6 caracteres). Salva a senha com hash `scrypt` (`sal:hash`) |
| `POST` | `/login` | Não | Autentica usuário (`email`, `senha`) e retorna `token` HMAC + dados do usuário sem senha |

### Animais

| Método | Endpoint | Auth | Descrição |
| ------ | -------- | ---- | --------- |
| `GET` | `/animais` | Não | Lista todos os animais (aceita filtro `?status=disponivel` ou `?status=adotado`) |
| `GET` | `/animais/:id` | Não | Retorna os dados de um animal pelo ID |
| `POST` | `/animais` | Bearer | Cadastra um novo animal vinculado ao usuário logado (`status` inicia como `disponivel`) |
| `PUT` | `/animais/:id` | Bearer (dono) | Edita um animal existente (somente o responsável pelo anúncio) |
| `DELETE` | `/animais/:id` | Bearer (dono) | Remove um animal e suas solicitações de interesse associadas (`204`) |

### Interesses (solicitações de adoção)

Todas as rotas exigem o cabeçalho `Authorization: Bearer <token>`.

| Método | Endpoint | Auth | Descrição |
| ------ | -------- | ---- | --------- |
| `GET` | `/interesses` | Bearer | Lista solicitações **recebidas** para os animais do usuário logado (inclui dados do animal e solicitante) |
| `GET` | `/interesses/meus` | Bearer | Lista solicitações **enviadas** pelo usuário logado (inclui dados do animal) |
| `POST` | `/interesses` | Bearer | Registra interesse em adotar um animal (`animalId`, `mensagem`) |
| `PUT` | `/interesses/:id` | Bearer (dono do animal) | Aceita ou recusa uma solicitação (`status`: `aceito` ou `recusado`) |

## Middlewares

### Globais (em `server.js`)

- **`log`**: registra data/hora, método HTTP e URL de toda requisição no formato `[AdotaPet] <data> <MÉTODO> <URL>`.
- **`cors`**: habilita requisições cross-origin.
- **`express.json`**: faz o parse do corpo JSON das requisições.
- **`rotaNaoEncontrada`**: responde `404` em JSON para rotas inexistentes.
- **`tratarErros`**: trata JSON malformado (`400`) e erros inesperados (`500`).

### Por rota (em `backend/middlewares/`)

| Middleware | Onde é usado | Função |
| ---------- | ------------ | ------ |
| `verificarArquivo` | Todas as rotas de dados | Verifica se os arquivos JSON necessários existem; caso contrário responde `500` |
| `autenticar` | Escrita em `/animais` e todas as rotas de `/interesses` | Valida o cabeçalho `Authorization: Bearer <token>` e define `req.usuarioId` (`401` se inválido) |
| `validarId` | Rotas com `:id` | Garante que `:id` seja um número inteiro positivo (`400` para ex.: `/animais/abc`) |
| `validarUsuario` | `POST /usuarios` | Valida `nome` (≥ 3 chars), formato de `email` e `senha` (≥ 6 chars) |
| `validarLogin` | `POST /login` | Exige `email` e `senha` preenchidos (`400`) |
| `validarAnimal` | `POST /animais`, `PUT /animais/:id` | Valida campos obrigatórios (`nome`, `raca`, `descricao`, `localizacao`), `especie`, `sexo`, `idade` e `imagem` (URL opcional) |
| `validarPorte` | `POST /animais`, `PUT /animais/:id` | **Regra do tema:** aceita apenas `pequeno`, `medio` ou `grande` (`400`) |
| `validarStatusAnimal` | `PUT /animais/:id` | Se enviado, valida `status` como `disponivel` ou `adotado` (`400`) |
| `verificarDono` | `PUT /animais/:id`, `DELETE /animais/:id` | Garante que apenas o responsável (`responsavelId`) edite ou exclua o animal (`403`; `404` se não existir) |
| `validarInteresse` | `POST /interesses` | Valida `animalId` e `mensagem` (máx. 500 chars) e aplica as **regras de adoção** do AdotaPet |
| `verificarResponsavelInteresse` | `PUT /interesses/:id` | Garante que apenas o responsável pelo animal responda à solicitação (`403`; `404` se não existir) |
| `validarStatusInteresse` | `PUT /interesses/:id` | Aceita apenas `aceito` ou `recusado` (`400`) |

## Regras de negócio do AdotaPet

- **Porte permitido (`validarPorte`):** apenas `pequeno`, `medio` ou `grande`.
- **Interesse no próprio animal (`validarInteresse`):** bloqueado com `403`.
- **Solicitação duplicada (`validarInteresse` e controller):** mesmo usuário no mesmo animal é bloqueado com `409`.
- **Animal indisponível (`validarInteresse`):** interesse em animal já adotado retorna `409`.
- **Animal inexistente (`validarInteresse`):** retorna `404`.
- **Aceitar solicitação (`PUT /interesses/:id`):** o animal muda automaticamente para `adotado` e as demais solicitações pendentes desse animal são recusadas automaticamente. Solicitação já respondida não pode ser alterada (`409`).
- **Exclusão de animal (`DELETE /animais/:id`):** remove também as solicitações vinculadas ao animal para evitar registros órfãos.
- **Segurança de senhas:** armazenadas exclusivamente como hash `scrypt` (`sal:hash`); senhas em texto puro nunca são aceitas no login.
- **E-mail único:** cadastro com e-mail já existente retorna `409`.

## Testes e entregas

- O roteiro completo dos **22 prints** (Thunder Client + log do terminal) está em [`prints/ROTEIRO.md`](prints/ROTEIRO.md).
- Os arquivos de dados em `backend/data/` devem ser mantidos limpos após os testes: `interesses.json` vazio (`[]`), animal `id: 1` (Rex) com `"status": "disponivel"`, pelo menos 2 animais em `animais.json` e todos os integrantes cadastrados (com senha em hash) em `usuarios.json`.
