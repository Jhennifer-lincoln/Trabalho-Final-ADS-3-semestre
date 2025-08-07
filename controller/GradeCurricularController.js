const GradeCurricularModel = require("../models/GradeCurricularModel");
const SerieModel = require("../models/SerieModel");
const AnoLetivoModel = require("../models/anoLetivoModel");
const DisciplinaModel = require("../models/disciplinaModel");

class GradeCurricularController {
  // view de gerenciamento: exibe formulário e lista
async gerenciarView(req, res) {
  try {
    const series      = await new SerieModel().listar();
    const anos        = await new AnoLetivoModel().listar();
    const disciplinas = await new DisciplinaModel().listar();
    const lista       = await new GradeCurricularModel().listar();

    // não precisa mapear nada, manda as instâncias brutas
    res.render("grade/gerenciar", { series, anos, disciplinas, lista });
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao carregar a view.");
  }
}

   

  // lista JSON
  async listar(req, res) {
    try {
      const lista = await new GradeCurricularModel().listar();
      res.status(200).json(lista);
    } catch (error) {
      console.error("Erro ao listar grades:", error);
      res.status(500).json({ erro: "Erro ao listar grades curriculares.", detalhes: error.message });
    }
  }

async gravar(req, res) {
  try {
    const { serie_id, anoLetivo_id, disciplinas, carga_horaria } = req.body;

    console.log("📥 Dados recebidos:", { serie_id, anoLetivo_id, disciplinas, carga_horaria });

    if (!serie_id || !anoLetivo_id || !Array.isArray(disciplinas) || disciplinas.length === 0 || !carga_horaria) {
      return res.status(400).json({ ok: false, erro: "Todos os campos são obrigatórios." });
    }

    const gradeModel = new GradeCurricularModel();
    const existe = await gradeModel.verificarDuplicidade(serie_id, anoLetivo_id, disciplinas.map(Number));

    if (existe) {
      return res.status(400).json({ ok: false, erro: "Essa grade já está cadastrada." });
    }

    const grade = new GradeCurricularModel(
      null,
      serie_id,
      anoLetivo_id,
      disciplinas.map(Number),
      carga_horaria
    );

    console.log("📦 Instância da grade criada:", grade);

    const idGrade = await grade.gravar();
    console.log("✅ ID da grade gravada:", idGrade);

    await grade.vincularDisciplinas(idGrade);
    console.log("🔗 Disciplinas vinculadas com sucesso.");

    res.json({
      ok: true,
      msg: "Grade cadastrada com sucesso.",
      novaGrade: {
        id_grade: idGrade,
        serie_id,
        anoLetivo_id,
        disciplinas,
        carga_horaria
      }
    });
  } catch (error) {
    console.error("❌ Erro ao criar grade:", error);
    res.status(500).json({ ok: false, msg: "Erro ao criar grade curricular.", detalhes: error.message });
  }
}async atualizar(req, res) {
  try {
    const { id } = req.params;
    const { serie_id, anoLetivo_id, disciplinas, carga_horaria } = req.body;

    // Constrói o model e atualiza dados básicos
    const model = new GradeCurricularModel(
      id,
      serie_id,
      anoLetivo_id,
      disciplinas,
      carga_horaria
    );

   // 1) apaga vínculos antigos
await model.excluirDisciplinasAntigas();

// 2) cria novos vínculos
await model.vincularDisciplinas();

// 3) atualiza os campos principais
await model.atualizarCampos();

    // Atualiza a própria grade
    const db = new (require("../utils/database"))();
    await db.ExecutaComandoNonQuery(
      `UPDATE Grade_Curricular 
         SET Serie_ID = ?, AnoLetivo_ID = ?, Carga_Horaria = ?
       WHERE ID_grade = ?`,
      [serie_id, anoLetivo_id, carga_horaria, id]
    );

    // Retorna no formato que seu JS espera:
    return res.json({ ok: true, msg: "Grade atualizada com sucesso." });

  } catch (err) {
    // 1) Log completo no console
    console.error("❌ Erro ao atualizar grade:", err);

    // 2) Retorna ok:false e msg: com o erro ou mensagem genérica
    const mensagem = err.message || "Erro ao atualizar grade.";
    return res.status(500).json({ ok: false, msg: mensagem });
  }
}

async excluir(req, res) {
  try {
    const { id } = req.params;
    const db = new (require("../utils/database"))();

    await db.ExecutaComandoNonQuery("DELETE FROM Grade_Disciplina WHERE ID_grade=?", [id]);
    await db.ExecutaComandoNonQuery("DELETE FROM Grade_Curricular WHERE ID_grade=?", [id]);

    res.json({ ok: true, msg: "Excluído com sucesso." });
  } catch (err) {
    res.status(500).json({ erro: "Erro ao excluir." });
  }
}
async obter(req, res) {
  try {
    const id = parseInt(req.params.id);
    const model = new GradeCurricularModel();
    const lista = await model.listar();
    const grade = lista.find(g => g.id_grade === id);

    if (!grade) {
      return res.status(404).json({ erro: "Grade não encontrada." });
    }

    res.json(grade);
  } catch (err) {
    console.error("❌ Erro ao obter grade:", err);
    res.status(500).json({ erro: "Erro ao obter grade curricular." });
  }
}



}

module.exports = GradeCurricularController;