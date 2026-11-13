
const express = require("express");
const router = express.Router();

const setoresController = require("../controllers/setoresController");

router.get("/", setoresController.listarSetores);

module.exports = router;
