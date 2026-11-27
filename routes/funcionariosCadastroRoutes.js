
const express = require("express");
const router = express.Router();

const protegerRotas = require("../middlewares/authMiddleware");

const funcionariosCadastroController = require("../controllers/funcionariosCadastroController");

// Listar e pesquisar funcionários
router.get(
  "/",
  protegerRotas,
  funcionariosCadastroController.listar
);

// Cadastrar funcionário
router.post(
  "/",
  protegerRotas,
  funcionariosCadastroController.cadastrar
);

// Editar funcionário
router.put(
  "/:matricula",
  protegerRotas,
  funcionariosCadastroController.editar
);

// Excluir funcionário
router.delete(
  "/:matricula",
  protegerRotas,
  funcionariosCadastroController.excluir
);

module.exports = router;
