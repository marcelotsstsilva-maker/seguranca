
const db = require("../db");

module.exports = {

  // ============================
  // Listar e pesquisar funcionários
  // ============================
  async listar(req, res) {
    try {
      const { busca } = req.query;

      let sql = `
        SELECT matricula, nome, cargo, setor
        FROM funcionarios
      `;

      let valores = [];

      if (busca && busca.trim() !== "") {
        sql += `
          WHERE nome LIKE ? OR CAST(matricula AS CHAR) LIKE ?
        `;

        const pesquisa = `%${busca.trim()}%`;
        valores = [pesquisa, pesquisa];
      }

      sql += " ORDER BY nome ASC";

      const [rows] = await db.query(sql, valores);

      res.json(rows);

    } catch (err) {
      console.error("Erro ao listar funcionários:", err);
      res.status(500).json({ error: "Erro ao listar funcionários." });
    }
  },

  // ============================
  // Cadastrar funcionário
  // ============================
  async cadastrar(req, res) {
    try {
      const { matricula, nome, setor, funcao } = req.body;

      if (!matricula || !nome?.trim() || !setor?.trim() || !funcao?.trim()) {
        return res.status(400).json({
          error: "Preencha todos os campos."
        });
      }

      if (!/^\d+$/.test(String(matricula).trim())) {
        return res.status(400).json({
          error: "A matrícula deve conter somente números."
        });
      }

      const [existentes] = await db.query(
        "SELECT matricula FROM funcionarios WHERE matricula = ?",
        [matricula]
      );

      if (existentes.length > 0) {
        return res.status(409).json({
          error: "Já existe um funcionário cadastrado com essa matrícula."
        });
      }

      await db.query(
        `INSERT INTO funcionarios (matricula, nome, cargo, setor)
         VALUES (?, ?, ?, ?)`,
        [matricula, nome.trim(), funcao.trim(), setor.trim()]
      );

      res.status(201).json({
        success: true,
        message: "Funcionário cadastrado com sucesso."
      });

    } catch (err) {
      console.error("Erro ao cadastrar funcionário:", err);
      res.status(500).json({ error: "Erro ao cadastrar funcionário." });
    }
  },

  // ============================
  // Editar funcionário
  // ============================
  async editar(req, res) {
    try {
      const { matricula } = req.params;
      const { nome, setor, funcao } = req.body;

      if (!nome?.trim() || !setor?.trim() || !funcao?.trim()) {
        return res.status(400).json({
          error: "Preencha todos os campos."
        });
      }

      const [existentes] = await db.query(
        "SELECT matricula FROM funcionarios WHERE matricula = ?",
        [matricula]
      );

      if (existentes.length === 0) {
        return res.status(404).json({
          error: "Funcionário não encontrado."
        });
      }

      if (existentes.length > 1) {
        return res.status(409).json({
          error: "Existem matrículas repetidas. Não é possível editar com segurança."
        });
      }

      await db.query(
        `UPDATE funcionarios
         SET nome = ?, cargo = ?, setor = ?
         WHERE matricula = ?`,
        [nome.trim(), funcao.trim(), setor.trim(), matricula]
      );

      res.json({
        success: true,
        message: "Funcionário atualizado com sucesso."
      });

    } catch (err) {
      console.error("Erro ao editar funcionário:", err);
      res.status(500).json({ error: "Erro ao editar funcionário." });
    }
  },

  // ============================
  // Excluir funcionário
  // ============================
  async excluir(req, res) {
    try {
      const { matricula } = req.params;

      const [existentes] = await db.query(
        "SELECT matricula FROM funcionarios WHERE matricula = ?",
        [matricula]
      );

      if (existentes.length === 0) {
        return res.status(404).json({
          error: "Funcionário não encontrado."
        });
      }

      if (existentes.length > 1) {
        return res.status(409).json({
          error: "Existem matrículas repetidas. Não é possível excluir com segurança."
        });
      }

      await db.query(
        "DELETE FROM funcionarios WHERE matricula = ?",
        [matricula]
      );

      res.json({
        success: true,
        message: "Funcionário excluído com sucesso."
      });

    } catch (err) {
      console.error("Erro ao excluir funcionário:", err);
      res.status(500).json({ error: "Erro ao excluir funcionário." });
    }
  }

};
