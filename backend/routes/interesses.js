const router = require('express').Router();
const controller = require('../controllers/interessesController');
const verificarArquivo = require('../middlewares/verificarArquivo');
const autenticar = require('../middlewares/autenticar');
const validarId = require('../middlewares/validarId');
const validarInteresse = require('../middlewares/validarInteresse');
const validarStatusInteresse = require('../middlewares/validarStatusInteresse');
const verificarResponsavelInteresse = require('../middlewares/verificarResponsavelInteresse');

// Estas rotas leem os três arquivos (interesses, animais e usuários).
const arquivos = [
  verificarArquivo('interesses.json'),
  verificarArquivo('animais.json'),
  verificarArquivo('usuarios.json'),
];

router.get('/', arquivos, autenticar, controller.listarRecebidas);
// "/meus" precisa vir antes de "/:id" para não ser tratado como um ID.
router.get('/meus', arquivos, autenticar, controller.listarMeus);
router.post('/', arquivos, autenticar, validarInteresse, controller.cadastrar);
router.put('/:id', arquivos, autenticar, validarId, verificarResponsavelInteresse, validarStatusInteresse, controller.atualizar);

module.exports = router;
