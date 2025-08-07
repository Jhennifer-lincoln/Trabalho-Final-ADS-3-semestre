const DisciplinaModel = require("../models/disciplinaModel");
const ProfessorModel = require("../models/professorModel");
const TurmaModel = require("../models/turmaModel");

class DisciplinaController {
    async listarDisciplinas(req, res) {
        try {
            const disciplinaModel = new DisciplinaModel();
            const disciplinas = await disciplinaModel.listar();
            res.render("disciplina/listaDisciplina.ejs", { disciplinas });
        } catch (error) {
            console.error("Erro ao listar disciplinas:", error);
            res.render("colaborador/colaborador.ejs", { disciplinas: [], mensagem: "Erro ao carregar a lista de disciplinas." });
        }
    }

    async cadastrarDisciplinaView(req, res) {
        res.render('disciplina/cadastroDisciplina.ejs', {
            msg: null,
            dadosForm: {},
            formEnviado: false
        });
    }
    async relatorioDisciplinas(req, res) {
  try {
    const model = new DisciplinaModel();
    const dados = await model.listarRelatorio();
    res.render("disciplina/relatorioDisciplina", {
      dados,
      erro: null,
      titulo: "Relatório de Disciplinas",
      usuario: req.session?.usuario || null
    });
  } catch (error) {
    console.error("Erro ao gerar relatório de disciplinas:", error);
    res.status(500).send("Erro ao gerar relatório de disciplinas.");
  }
}

    async cadastrarDisciplina(req, res) {
        const { nome, carga_horaria, descricao } = req.body;

        if (!nome || !carga_horaria || !descricao) {
            return res.json({
                ok: false,
                msg: "Todos os campos são obrigatórios!"
            });
        }

        try {
            const disciplina = new DisciplinaModel();
            disciplina.nome = nome;

            const jaExiste = await disciplina.existe();

            if (jaExiste) {
                return res.json({
                    ok: false,
                    msg: "Disciplina já cadastrada!"
                });
            }

            disciplina.carga_horaria = carga_horaria;
            disciplina.descricao = descricao;

            const sucesso = await disciplina.gravar();

            if (sucesso) {
                return res.json({
                    ok: true,
                    msg: "Disciplina cadastrada com sucesso!"
                });
            } else {
                return res.json({
                    ok: false,
                    msg: "Erro ao gravar a disciplina no banco de dados."
                });
            }
        } catch (error) {
            console.error("Erro ao cadastrar disciplina:", error);
            return res.json({
                ok: false,
                msg: "Erro interno ao tentar cadastrar disciplina."
            });
        }
    }

    
    async adicionarDisciplinasView(req, res) {
        const turmaModel = new TurmaModel();
        const disciplinaModel = new DisciplinaModel();

        const turmas = await turmaModel.listar();
        const disciplinas = await disciplinaModel.listar();

        res.render('turma/adicionarDisciplina.ejs', { turmas, disciplinas });
    }

    async adicionarDisciplinas(req, res) {
        try {
            const { turma_id, disciplinas } = req.body;

            let turma = new TurmaModel();
            turma.id_turma = turma_id;

            let sucesso = await turma.gravarDisciplinas(disciplinas);

            if (sucesso)
                res.send({ ok: true, msg: "Disciplinas associadas com sucesso!" });
            else
                res.send({ ok: false, msg: "Erro ao associar disciplinas à turma." });
        } catch (error) {
            console.error("Erro ao associar disciplinas:", error);
            res.send({ ok: false, msg: "Erro interno no servidor." });
        }
    }

    async listarTurmaDisciplina(req, res) {
        try {
            const turmaModel = new TurmaModel();
            const associacoes = await turmaModel.listarAssociacoes();

            res.render("turma/disciplinasTurma.ejs", { associacoes });
        } catch (error) {
            console.error("Erro ao carregar associações turma-disciplina:", error);
            res.render("colaborador/colaborador.ejs", {
                mensagem: "Erro ao carregar a listagem de associações."
            });
        }
    }

    async listarProfessorDisciplina(req, res) {
  try {
    const professorModel = new ProfessorModel();
    const disciplinaModel = new DisciplinaModel();

    const associacoes = await professorModel.listarAssociacoes();
    const professores = await professorModel.listar();  // Necessário para o modal
    const disciplinas = await disciplinaModel.listar(); // Necessário para o modal

    res.render("professor/disciplinasProfessor.ejs", {
      associacoes,
      professores,
      disciplinas
    });
  } catch (error) {
    console.error("Erro ao carregar professor-disciplina:", error);
    res.render("colaborador/colaborador.ejs", {
      mensagem: "Erro ao carregar associações entre professor e disciplina."
    });
  }
}



    async adicionarDisciplinasProView(req, res) {
        const professorModel = new ProfessorModel();
        const disciplinaModel = new DisciplinaModel();

        const professores = await professorModel.listar();
        const disciplinas = await disciplinaModel.listar();

       res.render('professor/adicionarDisciplina.ejs', {
    professores,
    disciplinas,
      associacoes: suas_associacoes || []
});
    }

    async adicionarDisciplinasPro(req, res) {
        try {
            const { professor_id, disciplinas } = req.body;

            let professor = new ProfessorModel();
            professor.id_professor = professor_id;

            let sucesso = await professor.gravarDisciplinas(disciplinas); 

            if (sucesso)
                res.send({ ok: true, msg: "Disciplinas associadas com sucesso ao professor!" });
            else
                res.send({ ok: false, msg: "Erro ao associar disciplinas ao professor." });
        } catch (error) {
            console.error("Erro ao associar disciplinas ao professor:", error);
            res.send({ ok: false, msg: "Erro interno no servidor." });
        }
    }

     async buscarAtividadesDaDisciplina(req, res) {
        const id = req.params.id;
        const disciplinaModel = new DisciplinaModel();

        try {
        const atividades = await disciplinaModel.buscarAtividades(id);
        res.json(atividades);
        } catch (error) {
        res.status(500).json({ erro: "Erro ao buscar atividades da disciplina." });
        }
    }

    async buscarHorariosDaDisciplina(req, res) {
        const id = req.params.id;
        const disciplinaModel = new DisciplinaModel();

        try {
        const horarios = await disciplinaModel.buscarHorarios(id);
        res.json(horarios);
        } catch (error) {
        res.status(500).json({ erro: "Erro ao buscar horários da disciplina." });
        }
    }

    async buscarNotasDaDisciplina(req, res) {
        const id = req.params.id;
        const disciplinaModel = new DisciplinaModel();

        try {
        const notas = await disciplinaModel.buscarNotas(id);
        res.json(notas);
        } catch (error) {
        res.status(500).json({ erro: "Erro ao buscar notas da disciplina." });
        }
    }

    async buscarProfessoresDaDisciplina(req, res) {
        const id = req.params.id;
        const disciplinaModel = new DisciplinaModel();

        try {
        const professores = await disciplinaModel.buscarProfessores(id);
        res.json(professores);
        } catch (error) {
        res.status(500).json({ erro: "Erro ao buscar professores da disciplina." });
        }
    }

    async buscarTurmasDaDisciplina(req, res) {
        const id = req.params.id;
        const disciplinaModel = new DisciplinaModel();

        try {
        const turmas = await disciplinaModel.buscarTurmas(id);
        res.json(turmas);
        } catch (error) {
        res.status(500).json({ erro: "Erro ao buscar turmas da disciplina." });
        }
    }

    async excluirDisciplina(req, res) {
    const id = req.params.id;
    const disciplinaModel = new DisciplinaModel();

    try {
        const temRel = await disciplinaModel.temRelacoes(id);
        if (temRel) {
        return res.status(400).json({
            erro: "Não é possível excluir a disciplina porque ela possui relacionamentos ativos."
        });
        }

        await disciplinaModel.excluir(id);
        return res.json({ ok: true });  // Resposta JSON informando sucesso
    } catch (error) {
        console.error("Erro ao excluir disciplina:", error);
        return res.status(500).json({
        erro: "Erro ao tentar excluir a disciplina."
        });
    }
    }
}

module.exports = DisciplinaController;
