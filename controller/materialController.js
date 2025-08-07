const MaterialModel = require("../models/MaterialModel");
const ColaboradorModel = require("../models/colaboradorModel");
const ProfessorModel = require("../models/professorModel");
const PDFDocument = require("pdfkit");
const ExcelJS = require("exceljs");

class MaterialController {
  async listar(req, res) {
    try {
      const materialModel = new MaterialModel();
      const lista = await materialModel.listar();
      res.json(lista);
    } catch (error) {
      console.error(error);
      res.status(500).json({ erro: "Erro ao listar materiais." });
    }
  }

  async gerenciarView(req, res) {
    try {
      const materialModel = new MaterialModel();
      const colaboradorModel = new ColaboradorModel();
      const materiais = await materialModel.listarComColaborador();
      const colaboradores = await colaboradorModel.listar();

      res.render("material/gerenciarMateriais", {
        materiais,
        colaboradores
      });
    } catch (error) {
      console.error(error);
      res.status(500).send("Erro ao carregar página de gerenciamento de materiais.");
    }
  }

  async obterPorId(req, res) {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ erro: "ID inválido." });

      const material = new MaterialModel();
      const resultado = await material.obter(id);

      if (!resultado) {
        return res.status(404).json({ erro: "Material não encontrado." });
      }

      res.status(200).json(resultado);
    } catch (error) {
      res.status(500).json({ erro: "Erro ao obter material.", detalhes: error.message });
    }
  }

  async criar(req, res) {
    try {
      const { nome, quantidade, colaborador_id } = req.body;

      if (!nome || quantidade == null || colaborador_id == null) {
        return res.status(400).json({ ok: false, msg: "Nome, quantidade e colaborador_id são obrigatórios." });
      }

      const material = new MaterialModel(null, nome, quantidade, colaborador_id);
      await material.gravar();

      res.json({ ok: true, msg: "Material cadastrado com sucesso." });
    } catch (error) {
      res.status(500).json({ ok: false, msg: "Erro ao criar material.", detalhes: error.message });
    }
  }

  async atualizarEstoque(req, res) {
    try {
      const id = parseInt(req.params.id);
      const { quantidade } = req.body;

      if (isNaN(id)) return res.status(400).json({ erro: "ID inválido." });
      if (quantidade == null) return res.status(400).json({ erro: "Quantidade é obrigatória." });

      const materialExistente = await new MaterialModel().obter(id);
      if (!materialExistente) return res.status(404).json({ erro: "Material não encontrado." });

      const material = new MaterialModel(id, materialExistente.nome, quantidade, materialExistente.colaborador_id);
      await material.atualizarEstoque();

      res.status(200).json({ ok: true, msg: "Estoque atualizado com sucesso." });
    } catch (error) {
      res.status(500).json({ erro: "Erro ao atualizar estoque.", detalhes: error.message });
    }
  }

  async deletar(req, res) {
    const id = parseInt(req.params.id);

    try {
      const model = new MaterialModel();

      const temUso = await model.temUsoAssociado(id);
      if (temUso) {
        return res.status(400).json({ msg: "Material vinculado a uso. Não pode ser excluído." });
      }

      await model.excluir(id);
      res.status(200).json({ msg: "Excluído com sucesso." });
    } catch (erro) {
      console.error("Erro ao excluir:", erro);
      res.status(500).json({ msg: "Erro no servidor." });
    }
  }

  async relatorioHTML(req, res) {
  try {
    const tipo        = req.query.tipo || "geral";
    const dataInicio  = req.query.dataInicio || "";
    const dataFim     = req.query.dataFim    || "";
    const colaborador = req.query.colaborador|| "";

    const materialModel     = new MaterialModel();
    const colaboradorModel  = new ColaboradorModel();
    const professorModel    = new ProfessorModel(); // adicionado

    let materiais = [];
    let professores = []; // inicializa vazio

    switch (tipo) {
      case "estoque_baixo":
        materiais = await materialModel.listarEstoqueBaixo();
        break;

      case "solicitantes": // novo caso
        materiais = await materialModel.listarEmprestimosDetalhado(dataInicio, dataFim);
        professores = await professorModel.listar(); // carrega professores
        break;

      case "por_colaborador":
        materiais = await materialModel.listarPorColaborador(colaborador);
        break;

      default:
        materiais = await materialModel.listarComColaborador();
    }

    const colaboradores = await colaboradorModel.listar();

    res.render("material/relatorioMateriais", {
      tipoRelatorio: tipo,
      materiais,
      colaboradores,
      professores, // adiciona para a view
      dataInicio,
      dataFim,
      colaborador
    });
  } catch (erro) {
    console.error("Erro ao gerar relatório HTML:", erro);
    res.status(500).send("Erro ao gerar relatório.");
  }
}

  async relatorioPDF(req, res) {
    try {
      const tipo = req.query.tipo || "geral";
      const materialModel = new MaterialModel();
      let materiais = [];

      switch (tipo) {
        case "estoque_baixo":
          materiais = await materialModel.listarEstoqueBaixo();
          break;
        case "emprestimos":
          materiais = await materialModel.listarEmprestimosDetalhado();
          break;
        case "por_colaborador":
          materiais = await materialModel.listarPorColaborador();
          break;
        default:
          materiais = await materialModel.listarComColaborador();
      }

      const doc = new PDFDocument();
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename=relatorio_${tipo}.pdf`);
      doc.pipe(res);

      doc.fontSize(18).text(`Relatório: ${tipo.replace("_", " ")}`, { align: "center" });
      doc.moveDown();

      materiais.forEach(mat => {
        for (const key in mat) {
          doc.fontSize(12).text(`${key}: ${mat[key]}`);
        }
        doc.moveDown();
      });

      doc.end();
    } catch (error) {
      console.error("Erro ao gerar PDF:", error);
      res.status(500).send("Erro ao gerar relatório PDF.");
    }
  }

  async relatorioExcel(req, res) {
    try {
      const tipo = req.query.tipo || "geral";
      const materialModel = new MaterialModel();
      let materiais = [];

      switch (tipo) {
        case "estoque_baixo":
          materiais = await materialModel.listarEstoqueBaixo();
          break;
        case "emprestimos":
          materiais = await materialModel.listarEmprestimosDetalhado();
          break;
        case "por_colaborador":
          materiais = await materialModel.listarPorColaborador();
          break;
        default:
          materiais = await materialModel.listarComColaborador();
      }

      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet("Relatório");

      if (materiais.length > 0) {
        sheet.columns = Object.keys(materiais[0]).map(key => ({ header: key, key }));
        materiais.forEach(mat => sheet.addRow(mat));
      }

      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename=relatorio_${tipo}.xlsx`);

      await workbook.xlsx.write(res);
      res.end();
    } catch (error) {
      console.error("Erro ao gerar Excel:", error);
      res.status(500).send("Erro ao gerar relatório Excel.");
    }
  }
}

module.exports = MaterialController;
