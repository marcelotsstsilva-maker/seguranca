
const db = require("../db");

exports.listarSetores = async (req, res) => {
  try {
    const [setores] = await db.query(`
      SELECT DISTINCT setor
      FROM epi_funcionario
      WHERE setor IS NOT NULL
        AND TRIM(setor) <> ''
      ORDER BY setor ASC
    `);

    res.json(setores);

  } catch (error) {
    console.error("Erro ao listar setores:", error);
    res.status(500).json({
      erro: "Erro ao buscar setores."
    });
  }
};
