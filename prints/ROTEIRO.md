# Roteiro de Prints — AdotaPet (Thunder Client)

São **22 capturas** salvas nesta pasta (`prints/`).

## Preparação

1. Instale a extensão **Thunder Client** no VS Code.
2. Com o servidor ligado (`cd backend` e `npm start` — no Windows PowerShell, se `npm` der erro de política de scripts, use `npm.cmd start` ou `node server.js`), **não reinicie o servidor** durante os prints (reiniciar invalida os tokens).
3. Em cada print, deixe visíveis: **método**, **URL** (`http://localhost:3000/...`), **corpo da resposta** e **status HTTP**.
4. Para pegar um token, faça `POST /login` e copie o valor de `token` (sem as aspas).
5. Nas requisições com login, abra a aba **Auth** → escolha **Bearer** → cole o token.
6. Para trocar de usuário, faça `POST /login` com o outro usuário e substitua o token na aba **Auth**.

> **Pré-requisito:** ter pelo menos **3 usuários** cadastrados em `backend/data/usuarios.json` (Ana + 2 integrantes reais). Cadastre os integrantes via `http://localhost:3000/pages/cadastro.html` (ou no print 5, via `POST /usuarios`).

---

## Tabela completa (22 prints, na ordem)

| # | Arquivo | Método e URL | Auth | Corpo (JSON) | Status esperado |
| - | ------- | ------------ | ---- | ------------ | --------------- |
| 1 | `01-get-animais.png` | `GET http://localhost:3000/animais` | Sem token | — | `200` |
| 2 | `02-get-animal-id.png` | `GET http://localhost:3000/animais/1` | Sem token | — | `200` |
| 3 | `03-get-id-invalido.png` | `GET http://localhost:3000/animais/abc` | Sem token | — | `400` |
| 4 | `04-get-id-inexistente.png` | `GET http://localhost:3000/animais/999` | Sem token | — | `404` |
| 5 | `05-cadastro-usuario.png` | `POST http://localhost:3000/usuarios` | Sem token | `{ "nome": "Nome Integrante", "email": "integrante@email.com", "senha": "sua_senha_6+_chars" }` | `201` |
| 6 | `06-email-duplicado.png` | `POST http://localhost:3000/usuarios` | Sem token | *(repetir exatamente o JSON do print 5)* | `409` |
| 7 | `07-usuario-sem-arroba.png` | `POST http://localhost:3000/usuarios` | Sem token | `{ "nome": "Teste", "email": "emailinvalido.com", "senha": "123456" }` | `400` |
| 8 | `08-login-valido.png` | `POST http://localhost:3000/login` | Sem token | `{ "email": "integrante@email.com", "senha": "sua_senha_6+_chars" }` | `200` |
| 9 | `09-login-invalido.png` | `POST http://localhost:3000/login` | Sem token | `{ "email": "integrante@email.com", "senha": "senha_errada" }` | `401` |
| 10 | `10-login-sem-senha.png` | `POST http://localhost:3000/login` | Sem token | `{ "email": "integrante@email.com" }` | `400` |
| 11 | `11-post-animal.png` | `POST http://localhost:3000/animais` | Bearer (integrante) | JSON de animal (abaixo) | `201` |
| 12 | `12-post-porte-invalido.png` | `POST http://localhost:3000/animais` | Bearer (integrante) | Mesmo JSON de animal com `"porte": "gigante"` | `400` |
| 13 | `13-post-sem-token.png` | `POST http://localhost:3000/animais` | Sem token | JSON de animal (abaixo) | `401` |
| 14 | `14-put-animal.png` | `PUT http://localhost:3000/animais/{idCriado}` | Bearer (mesmo usuário do print 11) | JSON de animal atualizado | `200` |
| 15 | `15-put-animal-alheio.png` | `PUT http://localhost:3000/animais/1` | Bearer (outro usuário, não Ana) | JSON de animal | `403` |
| 16 | `16-delete-animal.png` | `DELETE http://localhost:3000/animais/{idCriado}` | Bearer (mesmo usuário do print 11) | — | `204` |
| 17 | `17-interesse-proprio-animal.png` | `POST http://localhost:3000/interesses` | Bearer (**Ana**) | `{ "animalId": 1, "mensagem": "Quero adotar o Rex" }` | `403` |
| 18 | `18-interesse-ok.png` | `POST http://localhost:3000/interesses` | Bearer (**Usuário 2**) | `{ "animalId": 1, "mensagem": "Quero adotar o Rex" }` | `201` |
| 19 | `19-interesse-duplicado.png` | `POST http://localhost:3000/interesses` | Bearer (**Usuário 2**) | *(repetir exatamente o JSON do print 18)* | `409` |
| 20 | `20-interesse-aceitar.png` | `PUT http://localhost:3000/interesses/1` | Bearer (**Ana**) | `{ "status": "aceito" }` | `200` |
| 21 | `21-interesse-animal-adotado.png` | `POST http://localhost:3000/interesses` | Bearer (**Usuário 3**) | `{ "animalId": 1, "mensagem": "Quero adotar o Rex" }` | `409` |
| 22 | `22-terminal-log.png` | Print do terminal do servidor | — | Várias linhas começando com `[AdotaPet]` | n/a |

---

## Corpos JSON prontos

### `POST /animais` (prints 11, 13 e base para 14/15)

```json
{
  "nome": "Thor",
  "especie": "cachorro",
  "raca": "Labrador",
  "idade": 3,
  "porte": "grande",
  "sexo": "macho",
  "descricao": "Calmo e companheiro",
  "localizacao": "João Pessoa - PB"
}
```

### `POST /animais` com porte inválido (print 12)

```json
{
  "nome": "Thor",
  "especie": "cachorro",
  "raca": "Labrador",
  "idade": 3,
  "porte": "gigante",
  "sexo": "macho",
  "descricao": "Calmo e companheiro",
  "localizacao": "João Pessoa - PB"
}
```

### `POST /interesses` (prints 17, 18, 19 e 21)

```json
{
  "animalId": 1,
  "mensagem": "Quero adotar o Rex"
}
```

### `PUT /interesses/1` (print 20)

```json
{
  "status": "aceito"
}
```

### `POST /login` (Ana — usuário de teste)

```json
{
  "email": "ana@email.com",
  "senha": "123456"
}
```

---

## Depois de tirar os 22 prints (Etapa 4)

Limpe os dados alterados pelos testes em `backend/data/`:

1. `backend/data/interesses.json` → deixar apenas `[]`.
2. `backend/data/animais.json` → voltar o animal `id: 1` (Rex) para `"status": "disponivel"` e conferir que existem pelo menos 2 animais.
3. `backend/data/usuarios.json` → **não apagar ninguém**; todos os integrantes precisam continuar lá com senha em hash (`sal:hash`).
