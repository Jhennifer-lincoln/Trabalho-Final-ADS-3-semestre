// ... imports mantidos
const AtividadeModel = require("../models/atividadeModel");
const TurmaModel = require("../models/turmaModel");
const DisciplinaModel = require("../models/disciplinaModel");
const ProfessorModel = require("../models/professorModel");
const EntregaModel = require("../models/entregaModel");
const AlunoModel = require("../models/alunoModel");
const NotaModel = require("../models/notas");



class ProfessorController {
    async professorView(req, res) {
        const perfil = req.cookies.usuarioPerfil;
        const id_professor = req.cookies.usuarioLogado;

        if (perfil !== "professor" || !id_professor) {
            return res.redirect("/login");
        }

        try {
            const professor = new ProfessorModel();
            professor.id_professor = id_professor;
            const disciplinas = await professor.listarDisciplinas(id_professor);

            res.render("professor/professor.ejs", { disciplinas });
        } catch (error) {
            console.error("Erro ao carregar área do professor:", error);
            res.render("professor/professor.ejs", { disciplinas: [] });
        }
    }
    async listarProfessores(req, res) {
        try {
            const professorModel = new ProfessorModel();
            const professores = await professorModel.listar();
            res.render("professor/listaProfessor.ejs", { professores });
        } catch (error) {
            console.error("Erro ao listar professores:", error);
            res.render("colaborador/colaborador.ejs", { professores: [], mensagem: "Erro ao carregar a lista de professores." });
        }
    }
    async relatorioProfessores(req, res) {
    try {
        const professorModel = new ProfessorModel();
        const professores = await professorModel.listarRelatorioProfessores();

        res.render("professor/relatorioProfessores.ejs", { professores, mensagem: null });

    } catch (error) {
        console.error("Erro ao gerar relatório de professores:", error);
        res.render("professor/relatorioProfessores.ejs", { professores: [], mensagem: "Erro ao carregar o relatório." });
    }
}

    // View para cadastrar professor
    async cadastrarProfessorView(req, res) {
        res.render('professor/cadastroProfessor.ejs');
    }

    // Cadastrar professor
    async cadastrarProfessor(req, res) {
        console.log("Dados recebidos:", req.body);

        if (
            req.body.nome !== "" &&
            req.body.cpf !== "" &&
            req.body.email !== "" &&
            req.body.senha !== "" &&
            req.body.telefone !== "" &&
            req.body.endereco !== "" &&
            req.body.cidade !== "" &&
            req.body.data_nascimento !== "" &&
            req.body.ativo !== undefined
        ) {
            try {
                let professor = new ProfessorModel();
                professor.nome = req.body.nome;
                professor.cpf = req.body.cpf;
                professor.email = req.body.email;
                professor.senha = req.body.senha;
                professor.telefone = req.body.telefone;
                professor.endereco = req.body.endereco;
                professor.cidade = req.body.cidade;
                professor.data_nascimento = req.body.data_nascimento;
                professor.ativo = req.body.ativo;

                let sucesso = await professor.gravar();

                if (sucesso) {
                    res.send({ ok: true, msg: "Professor cadastrado com sucesso!" });
                } else {
                    res.send({ ok: false, msg: "Erro ao inserir o professor no banco de dados!" });
                }
            } catch (error) {
                console.error("Erro ao cadastrar professor:", error);
                res.send({ ok: false, msg: "Erro ao cadastrar professor no sistema!" });
            }
        } else {
            res.send({
                ok: false,
                msg: "As informações do professor estão incorretas ou incompletas!"
            });
        }
    }

    async cadastrarAtividadeView(req, res) {
    const idProfessor = req.cookies.usuarioLogado;
    let idDisciplina = req.query.id_disciplina;

    try {
        const professorModel = new ProfessorModel();

        // 🔍 Busca as disciplinas associadas
        const disciplinas = await professorModel.listarDisciplinas(idProfessor);


        // ❌ Nenhuma disciplina encontrada
        if (!disciplinas || disciplinas.length === 0) {
            return res.render("professor/cadastroAtividade.ejs", {
                disciplina: null,
                turmas: [],
                idProfessor
            });
        }

        // ✅ Seleciona a primeira disciplina se não foi passada via query
        if (!idDisciplina) {
            idDisciplina = disciplinas[0].ID_disciplina;
        }

        const disciplinaModel = new DisciplinaModel();
        const disciplina = await disciplinaModel.obterPorId(idDisciplina);

        const turmaModel = new TurmaModel();
        const turmas = await turmaModel.listarPorDisciplina(idDisciplina);

        res.render("professor/cadastroAtividade.ejs", {
            disciplina,
            turmas,
            idProfessor
        });

    } catch (error) {
        console.error("Erro ao carregar a view de cadastro de atividade:", error);
        res.send("Erro ao carregar a página de atividade.");
    }
}



    async cadastrarAtividade(req, res) {
        const { titulo, descricao, data_entrega, id_professor, id_turma, id_disciplina } = req.body;

        if (titulo && descricao && data_entrega && id_professor && id_turma && id_disciplina) {
            try {
                const atividade = new AtividadeModel();
                atividade.titulo = titulo;
                atividade.descricao = descricao;
                atividade.data_entrega = data_entrega;
                atividade.id_professor = id_professor;
                atividade.id_turma = id_turma;
                atividade.id_disciplina = id_disciplina;

                const sucesso = await atividade.gravar();

                if (sucesso) {
                    res.send({ ok: true, msg: "Atividade cadastrada com sucesso!" });
                } else {
                    res.send({ ok: false, msg: "Erro ao inserir a atividade no banco de dados!" });
                }
            } catch (error) {
                console.error("Erro ao cadastrar atividade:", error);
                res.send({ ok: false, msg: "Erro ao cadastrar atividade no sistema!" });
            }
        } else {
            res.send({
                ok: false,
                msg: "As informações da atividade estão incorretas ou incompletas!"
            });
        }
    }

    async visualizarEntregasDaAtividade(req, res) {
        try {
            const idAtividade = req.params.id;

            const entregaModel = new EntregaModel();
            const atividadeModel = new AtividadeModel();

            const atividade = await atividadeModel.buscarPorId(idAtividade);
            const entregas = await entregaModel.listarEntregasPorAtividade(idAtividade);

            res.render("professor/listaAtividadeEntregue.ejs", { atividade, entregas });
        } catch (erro) {
            console.error("Erro ao buscar entregas da atividade:", erro);
            res.status(500).send("Erro ao carregar entregas da atividade.");
        }
    }

    async listarAtividades(req, res) {
        try {
            const id_disciplina = req.params.id_disciplina;

            const atividadeModel = new AtividadeModel();
            const atividades = await atividadeModel.listarPorDisciplina(id_disciplina);


            res.render("professor/listaAtividade.ejs", { atividades });
        } catch (erro) {
            console.error("Erro ao listar atividades:", erro);
            res.status(500).send("Erro interno ao carregar as atividades.");
        }
    }

    // ✅ Atualizado: Sem peso
    async registrarAvaliacao(req, res) {
        try {
            const { idEntrega, nota, comentario } = req.body;

            if (!idEntrega || nota == null) {
                return res.send({ ok: false, msg: "Dados incompletos para avaliação." });
            }

            const entregaModel = new EntregaModel();
            await entregaModel.registrarAvaliacao(idEntrega, nota, comentario);

            res.send({ ok: true, msg: "Avaliação registrada com sucesso!" });
        } catch (error) {
            console.error("Erro ao registrar avaliação:", error);
            res.send({ ok: false, msg: "Erro ao registrar a avaliação." });
        }
    }

    async avaliarEntregaAPI(req, res) {
        try {
            const { id_entrega, nota, comentario } = req.body;

            if (!id_entrega || nota == null) {
                return res.status(400).json({ ok: false, msg: "Dados incompletos para avaliação." });
            }

            const entregaModel = new EntregaModel();
            await entregaModel.registrarAvaliacao(id_entrega, nota, comentario);

            res.status(200).json({ ok: true, msg: "Avaliação registrada com sucesso!" });
        } catch (error) {
            console.error("Erro ao registrar avaliação (API):", error);
            res.status(500).json({ ok: false, msg: "Erro ao registrar avaliação." });
        }
    }


    // ✅ Atualizado: média simples
    async lancarNotaView(req, res) {
        const id_professor = req.cookies.usuarioLogado;
        const id_disciplina = req.query.id_disciplina || null;

        if (!id_professor) return res.redirect("/login");

        try {
            const professor = new ProfessorModel();
            professor.id_professor = id_professor;
            const disciplinas = await professor.listarDisciplinas();

            if (!id_disciplina) {
                return res.render("professor/lancarNota.ejs", {
                    disciplinas,
                    idDisciplinaSelecionada: null,
                    alunos: [],
                    atividades: [],
                    entregas: []
                });
            }

            const atividadeModel = new AtividadeModel();
            const alunoModel = new AlunoModel();
            const entregaModel = new EntregaModel();

            const atividades = await atividadeModel.listarPorDisciplina(id_disciplina);
            const alunos = await alunoModel.listarPorDisciplina(id_disciplina);
            const entregas = await entregaModel.listarEntregasPorDisciplina(id_disciplina);

            alunos.forEach(aluno => {
                const entregasDoAluno = entregas.filter(e => e.ID_aluno == aluno.ID_aluno);

                let somaNotas = 0;
                let total = 0;

                entregasDoAluno.forEach(ent => {
                    const nota = parseFloat(ent.Nota || 0);
                    if (!isNaN(nota)) {
                        somaNotas += nota;
                        total++;
                    }
                });

                aluno.mediaAtividade = total > 0 ? (somaNotas / total).toFixed(2) : null;
                aluno.totalAtividades = total;
            });

            res.render("professor/quadroNotas.ejs", {
                disciplinas,
                idDisciplinaSelecionada: id_disciplina,
                alunos,
                atividades,
                entregas
            });

        } catch (error) {
            console.error("Erro ao carregar tela de lançamento de notas:", error);
            res.send("Erro ao carregar página.");
        }
    }

    async salvarNotas(req, res) {
        try {
            const { notas, id_disciplina } = req.body;

            if (!Array.isArray(notas) || notas.length === 0) {
                return res.status(400).json({ ok: false, msg: "Nenhuma nota enviada." });
            }

            for (const item of notas) {
                const { id_aluno, nota } = item;

                if (id_aluno && id_disciplina && !isNaN(nota)) {
                    const notaModel = new NotaModel(id_aluno, id_disciplina, nota, new Date());
                    await notaModel.inserirOuAtualizarNota();
                }
            }

            res.json({ ok: true, msg: "Notas salvas com sucesso!" });
        } catch (error) {
            console.error("Erro ao salvar notas:", error);
            res.status(500).json({ ok: false, msg: "Erro ao salvar notas." });
        }
    }

    // ------ Funções adicionadas ------

    async temRelacoes(req, res) {
        try {
            const id = req.params.id;
            const professorModel = new ProfessorModel();
            const tem = await professorModel.temRelacoes(id);
            res.json({ tem });
        } catch (error) {
            res.status(500).json({ erro: 'Erro ao verificar relações.' });
        }
    }

    async listarAtividadesProfessor(req, res) {
        try {
            const id = req.params.id;
            const professorModel = new ProfessorModel();
            const atividades = await professorModel.buscarAtividades(id);
            res.json(atividades);
        } catch (error) {
            console.error("Erro em listarAtividadesProfessor:", error);
            res.status(500).json({ erro: 'Erro ao listar atividades.' });
        }
    }

    async verificarCpf(req, res) {
        try {
        const cpf = req.params.cpf;
        const professorModel = new ProfessorModel();
        const professor = await professorModel.buscarPorCpf(cpf);
        if (professor) {
            return res.json({ exists: true });
        }
        res.json({ exists: false });
        } catch (error) {
        console.error("Erro em verificarCpf:", error);
        res.status(500).json({ exists: false, error: 'Erro interno' });
        }
    }

    async verificarEmail(req, res) {
        try {
        const email = req.params.email;
        const professorModel = new ProfessorModel();
        const professor = await professorModel.buscarPorEmail(email);
        if (professor) {
            return res.json({ exists: true });
        }
        res.json({ exists: false });
        } catch (error) {
        console.error("Erro em verificarEmail:", error);
        res.status(500).json({ exists: false, error: 'Erro interno' });
        }
    }

    async listarDisciplinasProfessor(req, res) {
        try {
            const id = req.params.id;
            const professorModel = new ProfessorModel();
            const disciplinas = await professorModel.buscarDisciplinas(id);
            res.json(disciplinas);
        } catch (error) {
            res.status(500).json({ erro: 'Erro ao listar disciplinas.' });
        }
    }

    async excluirProfessor(req, res) {
        try {
            const id = req.params.id;
            const professorModel = new ProfessorModel();
            const tem = await professorModel.temRelacoes(id);
            if (tem) {
                return res.status(400).json({ erro: 'Não é possível excluir: o professor possui relacionamentos.' });
            }
            await professorModel.excluir(id);
            res.status(200).json({ mensagem: 'Professor excluído com sucesso.' });
        } catch (error) {
            res.status(500).json({ erro: 'Erro ao excluir professor.' });
        }
    }
}

module.exports = ProfessorController;
