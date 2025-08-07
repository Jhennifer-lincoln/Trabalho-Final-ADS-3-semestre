const Database        = require("../utils/database");  
const AlunoModel = require("../models/alunoModel");
const TurmaModel = require('../models/turmaModel');
const SerieModel = require('../models/SerieModel');
const SalaModel = require("../models/salaModel");
const AnoLetivoModel = require("../models/anoLetivoModel");
const MatriculaModel = require("../models/matriculaModel");

class ColaboradorController {
    async colaboradorView(req, res) {
        res.render("colaborador/colaborador.ejs");
    }

    async efetuarMatriculaView(req, res) {

        let aluno = new AlunoModel();
        let serie = new SerieModel();
        let turma = new TurmaModel();
        let sala = new SalaModel();
        let anoLetivo = new AnoLetivoModel();

        let alunos = await aluno.listar();
        let series = await serie.listar();
        let turmas = await turma.listar();
        let salas = await sala.listar();
        let anosLetivos = await anoLetivo.listar();

        res.render('aluno/matricula.ejs', {
            alunos,
            series,
            turmas,
            salas,
            anosLetivos
        });

    }

   async efetuarMatricula(req, res) {
    console.log("REQ.BODY =", req.body);
    try {
      // Monta o objeto de matrícula
      let matricula = new MatriculaModel();
      matricula.aluno_id      = req.body.aluno_id;
      matricula.serie_id      = req.body.serie_id;
      matricula.turma_id      = req.body.turma_id;
      matricula.sala_id       = req.body.sala_id;
      matricula.anoLetivo_id  = req.body.anoLetivo_id;
      matricula.data_matricula= req.body.data_matricula;

      // 1) Verifica duplicata
      const banco = new Database();
      const [row] = await banco.ExecutaComando(
        `SELECT COUNT(*) AS total
         FROM Matricula
         WHERE Aluno_ID = ? AND Turma_ID = ? AND AnoLetivo_ID = ?`,
        [matricula.aluno_id, matricula.turma_id, matricula.anoLetivo_id]
      );
      if (row.total > 0) {
        return res.send({
          ok: false,
          msg: "Este aluno já está matriculado nesta turma para este ano letivo."
        });
      }

      // 2) Caso não exista duplicata, grava
      const sucesso = await matricula.gravar();
      if (sucesso) {
        return res.send({ ok: true, msg: "Matrícula realizada com sucesso!" });
      } else {
        return res.send({ ok: false, msg: "Erro ao gravar matrícula." });
      }

    } catch (error) {
      console.error("Erro ao cadastrar matrícula:", error);
      return res.send({ ok: false, msg: "Erro no servidor!" });
    }
  }

}

module.exports = ColaboradorController;
