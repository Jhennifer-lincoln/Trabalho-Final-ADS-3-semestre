// controllers/quadroNotasController.js
const NotaModel = require("../models/notas");
const DisciplinaModel = require("../models/disciplinaModel");
const AlunoModel = require("../models/alunoModel");
const ProfessorModel = require("../models/professorModel");
const EntregaModel = require("../models/entregaModel");
const TurmaModel = require("../models/turmaModel");
const AtividadeModel = require("../models/atividadeModel");

class QuadroNotasController {
    async exibirQuadroNotas(req, res) {
        const perfil = req.cookies.usuarioPerfil;
        const id_professor = req.cookies.usuarioLogado;
        const id_disciplina = req.query.id_disciplina;
        const id_turma = req.query.id_turma;

        if (perfil !== "professor" || !id_professor) {
            return res.redirect("/login");
        }

        try {
            const professor = new ProfessorModel();
            professor.id_professor = id_professor;
            const disciplinas = await professor.listarDisciplinas(id_professor);


            const turmaModel = new TurmaModel();
            const turmas = id_disciplina ? await turmaModel.listarPorDisciplina(id_disciplina) : [];

            let alunos = [];
            let entregas = [];
            let atividades = [];

            if (id_disciplina && id_turma) {
                alunos = await turmaModel.listarAlunosPorDisciplina(id_disciplina, id_turma);

                const entregaModel = new EntregaModel();
                entregas = await entregaModel.listarEntregasPorDisciplina(id_disciplina);

                const atividadeModel = new AtividadeModel();
                atividades = await atividadeModel.listarAtividadesPorDisciplinaETurma(id_disciplina, id_turma);
            }

            alunos.forEach(aluno => {
                aluno.notasAtividades = [];
                aluno.notaProva = null;
                aluno.notaFinal = null;
                const entregasAluno = entregas.filter(e => e.ID_aluno == aluno.ID_aluno);
                aluno.entregas = entregasAluno;
                const notasComPenalidade = [];

                atividades.forEach(atividade => {
                    const entrega = entregasAluno.find(e => e.ID_atividade == atividade.ID_atividade);
                    if (entrega && entrega.Nota !== null) {
                        const nota = parseFloat(entrega.Nota);
                        aluno.notasAtividades.push(nota);
                        notasComPenalidade.push(nota);
                    } else {
                        notasComPenalidade.push(0);
                    }
                });

                if (notasComPenalidade.length > 0) {
                    const soma = notasComPenalidade.reduce((acc, n) => acc + n, 0);
                    aluno.notaFinal = (soma / notasComPenalidade.length).toFixed(2);
                }
            });

            res.render("professor/quadroNotas.ejs", {
                disciplinas,
                turmas,
                idDisciplinaSelecionada: id_disciplina,
                idTurmaSelecionada: id_turma,
                alunos,
                atividades
            });
        } catch (error) {
            console.error("Erro ao carregar quadro de notas:", error);
            res.status(500).send("Erro interno no servidor.");
        }
    }

    async salvarNota(req, res) {
        try {
            const { id_aluno, id_disciplina, nota, } = req.body;

            if (!id_aluno || !id_disciplina || nota === undefined) {
                return res.send("Todos os campos são obrigatórios.");
            }

            const notaModel = new NotaModel(null, id_aluno, id_disciplina, nota);
            await notaModel.inserirNota();

            res.redirect("/professor/quadroNotas");
        } catch (error) {
            console.error("Erro ao salvar nota:", error);
            res.send("Erro ao salvar nota.");
        }
    }
}

module.exports = QuadroNotasController;
