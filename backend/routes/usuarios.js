const router = require('express').Router();
const controller = require('../controllers/usuariosController');
const verificarArquivo = require('../middlewares/verificarArquivo');
const validarUsuario = require('../middlewares/validarUsuario');
const validarLogin = require('../middlewares/validarLogin');

const arquivo = verificarArquivo('usuarios.json');

router.post('/usuarios', arquivo, validarUsuario, controller.cadastrar);
router.post('/login', arquivo, validarLogin, controller.login);

module.exports = router;
