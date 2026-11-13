
const db = require("../db");
const PDFDocument = require("pdfkit");
const path = require("path");
const fs = require("fs");

// 🔹 Formatar datas
function formatDate(value) {
  if (!value) return "";

  if (value instanceof Date) {
    return `${String(value.getDate()).padStart(2, "0")}/${String(value.getMonth() + 1).padStart(2, "0")}/${value.getFullYear()}`;
  }

  const m = value.toString().match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (m) return `${m[3]}/${m[2]}/${m[1]}`;

  return value.toString();
}

// ---------------- RELATÓRIO DE EPIs POR SETOR ----------------
exports.relatorioEpiSetor = async (req, res) => {
  try {
    const { setor } = req.query;

    if (!setor) {
      return res.status(400).json({
        error: "Setor é obrigatório"
      });
    }

    const [rows] = await db.query(
      `SELECT nome, matricula, setor, funcao, epi, ca,
              entrega, validade, quantidade, vida
       FROM epi_funcionario
       WHERE setor = ?
         AND (devolucao IS NULL OR devolucao = '')
       ORDER BY nome ASC, entrega DESC`,
      [setor]
    );

    const doc = new PDFDocument({ margin: 40 });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      "inline; filename=relatorio_epi_setor.pdf"
    );

    doc.pipe(res);

    // =================== CABEÇALHO ===================
    const logoPath = path.join(__dirname, "../frontend/Logo.jpg");

    if (fs.existsSync(logoPath)) {
      doc.image(logoPath, 40, 40, { height: 40 });
      doc.moveDown(5);
    } else {
      console.warn("Logo não encontrada:", logoPath);
    }

    // =================== TÍTULO ===================
    doc.font("Helvetica-Bold")
      .fontSize(16)
      .text(`Relatório de EPIs - Setor: ${setor}`, {
        align: "center"
      });

    doc.moveDown(2);

    // =================== SEM REGISTROS ===================
    if (rows.length === 0) {
      doc.font("Helvetica")
        .fontSize(12)
        .text("Nenhum EPI ativo encontrado para este setor.", {
          align: "center"
        });

      doc.end();
      return;
    }

    // =================== AGRUPAR FUNCIONÁRIOS ===================
    const funcionarios = {};

    rows.forEach((r) => {
      const chave = r.matricula || r.nome;

      if (!funcionarios[chave]) {
        funcionarios[chave] = {
          nome: r.nome,
          matricula: r.matricula,
          setor: r.setor,
          funcao: r.funcao,
          epis: []
        };
      }

      funcionarios[chave].epis.push(r);
    });

    
    // =================== LISTAGEM ===================
    Object.values(funcionarios).forEach((funcionario) => {

      if (doc.y > 680) {
        doc.addPage();
      }

      // Dados do funcionário
      doc.font("Helvetica-Bold")
        .fontSize(12)
        .text(`Funcionário: ${funcionario.nome || "Não informado"}`);

      doc.moveDown(0.5);

      doc.font("Helvetica-Bold")
        .text("Matrícula: ", { continued: true });

      doc.font("Helvetica")
        .text(funcionario.matricula || "Não informado");

      doc.moveDown(0.5);

      doc.font("Helvetica-Bold")
        .text("Função: ", { continued: true });

      doc.font("Helvetica")
        .text(funcionario.funcao || "Não informado");

      doc.moveDown(1);

      // =================== EPIs DO FUNCIONÁRIO ===================
      funcionario.epis.forEach((r) => {

        if (doc.y > 720) {
          doc.addPage();
        }

        // Nome do EPI
        doc.font("Helvetica-Bold").text("EPI: ", {
          continued: true
        });

        doc.font("Helvetica").text(r.epi || "Não informado");

        doc.moveDown(0.5);

        // CA e quantidade
        doc.font("Helvetica-Bold").text("CA: ", {
          continued: true
        });

        doc.font("Helvetica").text(r.ca || "Não informado", {
          continued: true
        });

        doc.font("Helvetica-Bold").text("   Quantidade: ", {
          continued: true
        });

        doc.font("Helvetica").text(r.quantidade || "0");

        doc.moveDown(0.5);

        // Validade e data de entrega
        doc.font("Helvetica-Bold").text("Validade: ", {
          continued: true
        });

        doc.font("Helvetica").text(
          formatDate(r.validade) || "Não informado",
          { continued: true }
        );

        doc.font("Helvetica-Bold").text("   Data de Entrega: ", {
          continued: true
        });

        doc.font("Helvetica").text(
          formatDate(r.entrega) || "Não informado"
        );

        doc.moveDown(0.5);

        // Vida útil
        doc.font("Helvetica-Bold").text("Vida Útil: ", {
          continued: true
        });

        doc.font("Helvetica").text(
          formatDate(r.vida) || "Não informado"
        );

        // Espaço entre um EPI e outro
        doc.moveDown(1);
      });

      // Linha separadora entre funcionários
      const y = doc.y;

      doc.moveTo(40, y)
        .lineTo(550, y)
        .strokeColor("#aaaaaa")
        .lineWidth(1)
        .stroke();

      doc.moveDown(1.5);
    });

    doc.end();

  } catch (err) {
    console.error("Erro no relatório de EPIs por setor:", err);

    if (!res.headersSent) {
      res.status(500).json({
        error: "Erro no relatório de EPIs por setor"
      });
    }
  }
};
