const MatriculaModel = require("../models/matriculaModel");
const DisciplinaModel = require("../models/disciplinaModel");
const AtividadeModel = require("../models/atividadeModel");
const EntregaModel = require("../models/entregaModel");
const NotaModel = require("../models/notas");
const AlunoModel = require("../models/alunoModel");
const ResponsavelModel = require("../models/responsavelModel");

const path = require("path");

class AlunoController {
    async alunoView(req, res) {
        const idAluno = req.cookies.usuarioLogado;
    
        try {
            const matriculaModel = new MatriculaModel();
            const matricula = await matriculaModel.obterPorAluno(idAluno);
    
            let disciplinas = [];
            let atividadesPorDisciplina = {};
            let entregasFeitas = [];
    
            if (matricula) {
                const disciplinaModel = new DisciplinaModel();
                disciplinas = await disciplinaModel.listarPorTurma(matricula.Turma_ID);
    
                const atividadeModel = new AtividadeModel();
                const entregaModel = new EntregaModel();
    
                for (const d of disciplinas) {
                    const atividades = await atividadeModel.listarPendentesPorDisciplinaETurma(d.ID_disciplina, matricula.Turma_ID);
    
                    // pega só os IDs das atividades
                    for (const a of atividades) {
                        const entrega = await entregaModel.buscarEntregaPorAlunoEAtividade(idAluno, a.ID_atividade);
                        if (entrega) {
                            entregasFeitas.push(a.ID_atividade);
                        }
                    }
    
                    atividadesPorDisciplina[d.ID_disciplina] = atividades;
                }
            }
    
            res.render("aluno/aluno.ejs", {
                disciplinas,
                atividadesPorDisciplina,
                entregasFeitas // novo
            });
    
        } catch (error) {
            console.error("Erro ao carregar área do aluno:", error);
            res.send("Erro ao carregar página do aluno.");
        }
    }

    async listarAlunos(req, res) {
        try {

            const alunoModel = new AlunoModel();
            const alunos = await alunoModel.listar();
            res.render("aluno/listaAluno.ejs", { alunos });
        } catch (error) {
            console.error("Erro ao listar alunos:", error);
            res.render("colaborador/colaborador.ejs", { alunos: [], mensagem: "Erro ao carregar a lista de alunos." });
        }
    }
    async relatorioAlunos(req, res) {
    try {
        const alunoModel = new AlunoModel();
        const alunos = await alunoModel.listarRelatorioDetalhado(); // ou listar()
        res.render("aluno/relatorioAluno", {
            titulo: "Relatório de Alunos",
            alunos,
            erro: null
        });
    } catch (error) {
        console.error("Erro ao gerar relatório de alunos:", error);
        res.render("aluno/relatorioAluno", {
            titulo: "Relatório de Alunos",
            alunos: [],
            erro: "Erro ao gerar relatório de alunos."
        });
    }
}

    async cadastrarAlunoView(req, res) {
        let responsavel = new ResponsavelModel();
        let listaResponsavel = await responsavel.listar();
        res.render('aluno/cadastroAluno.ejs', { responsaveis: listaResponsavel });
    }

    async cadastrarAluno(req, res) {
        console.log("Dados recebidos:", req.body);
        if (
            req.body.nome !== "" &&
            req.body.email !== "" &&
            req.body.senha !== "" &&
            req.body.cpf !== "" &&
            req.body.data_nascimento !== "" &&
            req.body.sexo !== "" &&
            req.body.naturalidade !== "" &&
            req.body.endereco !== "" &&
            req.body.cep !== "" &&
            req.body.ativo !== undefined &&
            req.body.responsavel_id !== ""
        ) {
            try {
                let aluno = new AlunoModel();
                aluno.nome = req.body.nome;
                aluno.email = req.body.email;
                aluno.senha = req.body.senha;
                aluno.cpf = req.body.cpf;
                aluno.data_nascimento = req.body.data_nascimento;
                aluno.sexo = req.body.sexo;
                aluno.naturalidade = req.body.naturalidade;
                aluno.endereco = req.body.endereco;
                aluno.cep = req.body.cep;
                aluno.ativo = req.body.ativo;
                aluno.responsavel_id = req.body.responsavel_id;

                let sucesso = await aluno.gravar();

                if (sucesso) {
                    res.send({ ok: true, msg: "Aluno cadastrado com sucesso!" });
                } else {
                    res.send({ ok: false, msg: "Erro ao inserir o aluno no banco de dados!" });
                }
            } catch (error) {
                console.error("Erro ao cadastrar aluno:", error);

                if (error.code === 'ER_DUP_ENTRY') {
                    let campoDuplicado = "";
                    if (error.sqlMessage.includes("email")) campoDuplicado = "Email";
                    else if (error.sqlMessage.includes("cpf")) campoDuplicado = "CPF";
                    else campoDuplicado = "Campo único";

                    res.send({ ok: false, msg: `${campoDuplicado} já cadastrado no sistema.` });
                } else {
                    res.send({ ok: false, msg: "Erro ao cadastrar aluno no sistema!" });
                }
            }
        } else {
            res.send({
                ok: false,
                msg: "As informações do aluno estão incorretas ou incompletas!"
            });
        }
    }

    async buscarEntregasDoAluno(req, res) {
        const alunoModel = new AlunoModel();
        const { id } = req.params;
        const entregas = await alunoModel.buscarEntregasDoAluno(id);
        res.json(entregas);
    }

    async buscarMatriculasDoAluno(req, res) {
        const alunoModel = new AlunoModel();
        const { id } = req.params;
        const matriculas = await alunoModel.buscarMatriculasDoAluno(id);
        res.json(matriculas);
    }

    async buscarMensalidadesDoAluno(req, res) {
        const alunoModel = new AlunoModel();
        const { id } = req.params;
        const mensalidades = await alunoModel.buscarMensalidadesDoAluno(id);
        res.json(mensalidades);
    }

    async buscarNotasDoAluno(req, res) {
        const alunoModel = new AlunoModel();
        const { id } = req.params;
        const notas = await alunoModel.buscarNotasDoAluno(id);
        res.json(notas);
    }
    
async ativarAluno(req, res) {
  try {
    const { id } = req.params;
    const model = new AlunoModel();
    const sucesso = await model.ativar(id);

    if (sucesso) {
      return res.json({ ok: true });
    } else {
      return res.status(400).json({ ok: false, msg: "Falha ao ativar aluno." });
    }
  } catch (error) {
    console.error("Erro ao ativar aluno:", error);
    return res.status(500).json({ ok: false, msg: "Erro interno ao ativar aluno." });
  }
}

    async excluirAluno(req, res) {
        const alunoModel = new AlunoModel();
        const { id } = req.params;

        const temRelacoes = await alunoModel.verificarRelacionamentosDoAluno(id);

        if (temRelacoes) {
            return res.status(400).json({
            sucesso: false,
            mensagem: "Este aluno possui registros relacionados (notas, entregas, mensalidades ou matrículas) e não pode ser excluído."
            });
        }

        await alunoModel.excluirAluno(id);
        res.json({
            sucesso: true,
            mensagem: "Aluno excluído com sucesso."
        });
    }

    async verificarCpfAluno(req, res) {
        const alunoModel = new AlunoModel();
        const { cpf } = req.params;

        try {
            const existe = await alunoModel.verificaCpfExistente(cpf);
            res.json({ existe });
        } catch (error) {
            res.status(500).json({ erro: "Erro ao verificar CPF" });
        }
    }

    async visualizarAtividade(req, res) {
        const idAtividade = req.params.id;
        const idAluno = req.cookies.usuarioLogado;
    
        const atividadeModel = new AtividadeModel();
        const entregaModel = new EntregaModel();
    
        try {
            const atividade = await atividadeModel.obterDetalhes(idAtividade);
            const entrega = await entregaModel.buscarEntregaPorAlunoEAtividade(idAluno, idAtividade);
    
            res.render("aluno/visualizaAtividade.ejs", {
                atividade,
                entrega,
                idAluno
            });
        } catch (err) {
            console.error("Erro ao carregar atividade:", err);
            res.send("Erro ao exibir atividade.");
        }
    }
    

    async entregarAtividade(req, res) {
        const idAluno = req.cookies.usuarioLogado;
        const idAtividade = req.body.id_atividade;
        const arquivo = req.file;
    
        if (!arquivo) {
            return res.status(400).json({ ok: false, msg: "Nenhum arquivo foi enviado." });
        }
    
        const caminhoRelativo = path.join("uploads/entregas", arquivo.filename);
    
        const entregaModel = new EntregaModel();
        try {
            await entregaModel.registrarEntrega({
                ID_aluno: idAluno,
                ID_atividade: idAtividade,
                Caminho_arquivo: caminhoRelativo,
                Data_entrega: new Date()
            });
    
            // Retorna JSON para o frontend lidar com a resposta
            res.json({ ok: true, msg: "Entrega realizada com sucesso!" });
        } catch (err) {
            console.error("Erro ao registrar entrega:", err);
            res.status(500).json({ ok: false, msg: "Erro ao entregar atividade." });
        }
    }
           async notasView(req, res) {
    const idAluno = req.cookies.usuarioLogado;
    const id_disciplina = req.query.id_disciplina;

    try {
        const disciplinaModel = new DisciplinaModel();
        const disciplinas = await disciplinaModel.listarPorAluno(idAluno);

        const notaModel = new NotaModel();
        let notasAluno = [];
        let atividadesNotas = [];

        if (id_disciplina) {
            notasAluno = await notaModel.listarNotasPorAlunoEDisciplina(idAluno, id_disciplina);
            atividadesNotas = await notaModel.listarNotasAtividadesPorAlunoEDisciplina(idAluno, id_disciplina);
        }

        res.render("aluno/notasAluno", {
            disciplinas,
            idDisciplinaSelecionada: id_disciplina,
            notasAluno,
            atividadesNotas
        });

    } catch (error) {
        console.error("Erro ao carregar notas do aluno:", error);
        res.send("Erro ao exibir notas do aluno.");
    }
}


async listarNotasPorDisciplina(req, res) {
    const idAluno = req.cookies.usuarioLogado;
    const idDisciplina = req.query.id_disciplina;

    try {
        const disciplinaModel = new DisciplinaModel();
        const disciplinas = await disciplinaModel.listarPorAluno(idAluno); // reusa a mesma função

        const notaModel = new NotaModel();
        const todasNotas = await notaModel.listarNotasPorAluno(idAluno);
        const notasFiltradas = todasNotas.filter(n => n.nomeDisciplinaId == idDisciplina);

        res.render("aluno/notasAluno.ejs", {
            disciplinas,
            idDisciplinaSelecionada: idDisciplina,
            notas: notasFiltradas
        });

    } catch (error) {
        console.error("Erro ao buscar notas:", error);
        res.send("Erro ao carregar notas da disciplina.");
    }
}
    
    
}

module.exports = AlunoController;
