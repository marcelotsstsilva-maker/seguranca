
const express = require("express");
const router = express.Router();

const relatorioEpiSetorController = require("../controllers/relatorioEpiSetorController");

// Relatório de EPIs por setor
router.get(
  "/relatorios-epi-setor",
  relatorioEpiSetorController.relatorioEpiSetor
);

module.exports = router;

