const router = require('express').Router();
const controller = require('../controllers/animaisController');
const verificarArquivo = require('../middlewares/verificarArquivo');
const validarId = require('../middlewares/validarId');
const validarAnimal = require('../middlewares/validarAnimal');
const validarPorte = require('../middlewares/validarPorte');
const validarStatusAnimal = require('../middlewares/validarStatusAnimal');

const autenticar = require('../middlewares/autenticar');
const verificarDono = require('../middlewares/verificarDono');

const arquivo = verificarArquivo('animais.json');

router.get('/', arquivo, controller.listar);
router.get('/:id', arquivo, validarId, controller.buscarPorId);
router.post('/', arquivo, autenticar, validarAnimal, validarPorte, controller.cadastrar);
router.put('/:id', arquivo, autenticar, validarId, verificarDono, validarAnimal, validarPorte, validarStatusAnimal, controller.editar);
router.delete('/:id', arquivo, autenticar, validarId, verificarDono, controller.excluir);

module.exports = router;
