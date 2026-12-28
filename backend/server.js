const path = require('node:path');
const express = require('express');
const cors = require('cors');
const log = require('./middlewares/log');
const { rotaNaoEncontrada, tratarErros } = require('./middlewares/erros');

const app = express();
const PORTA = process.env.PORT || 3000;

// Middlewares globais (o log vem primeiro para registrar até requisições inválidas)
app.use(log);
app.use(cors());
app.use(express.json());

// Rotas
app.use('/status', require('./routes/status'));
app.use('/animais', require('./routes/animais'));
app.use(require('./routes/usuarios'));
app.use('/interesses', require('./routes/interesses'));

// Front-end servido pelo próprio Express (backend/ e data/ não ficam expostos)
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.use(rotaNaoEncontrada);
app.use(tratarErros);

app.listen(PORTA, (erro) => {
  if (erro) throw erro;
  console.log(`[AdotaPet] Servidor rodando em http://localhost:${PORTA}`);
});
