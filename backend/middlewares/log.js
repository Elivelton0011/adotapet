function log(req, res, next) {
  console.log(`[AdotaPet] ${new Date().toLocaleString('pt-BR')} ${req.method} ${req.originalUrl}`);
  next();
}

module.exports = log;
