const express = require("express");
const AutenticacaoMiddlewares = require("../middlewares/autenticacaoMiddlewares");
const ColaboradorController = require("../controller/colaboradorController");
const AlunoController = require("../controller/alunoController");
const DisciplinaController = require("../controller/disciplinaController");
const TurmaController = require("../controller/turmaController");
const SerieController = require("../controller/serieController");
const AnoLetivoController = require("../controller/anoLetivoController");
const ProfessorController = require("../controller/professorController");
const SalaController          = require("../controller/salaController");   // <–– import

const rotaColaborador = express.Router();

const ctrl = new ColaboradorController();
const ctrlAluno = new AlunoController();
const ctrlDisciplina = new DisciplinaController();
const ctrlTurma = new TurmaController ();
const ctrlSerie = new SerieController();
const ctrlAnoLetivo = new AnoLetivoController ();
const ctrlProfessor = new ProfessorController ();
const ctrlSala    = new SalaController();  
let auth = new AutenticacaoMiddlewares();

rotaColaborador.get("/", auth.validar, ctrl.colaboradorView);

//Alunos
rotaColaborador.get("/listaAluno", auth.validar, ctrlAluno.listarAlunos);
rotaColaborador.get("/cadastrarAluno", auth.validar, ctrlAluno.cadastrarAlunoView);
rotaColaborador.get("/relatorioAluno", auth.validar, ctrlAluno.relatorioAlunos);
rotaColaborador.post("/cadastrarAluno", auth.validar, ctrlAluno.cadastrarAluno);
// Ações específicas dos Alunos (Entregas, Matrículas, Mensalidades, Notas e Exclusão)
rotaColaborador.get("/aluno/:id/entregas", auth.validar, ctrlAluno.buscarEntregasDoAluno);
rotaColaborador.get("/aluno/:id/matriculas", auth.validar, ctrlAluno.buscarMatriculasDoAluno);
rotaColaborador.get("/aluno/:id/mensalidades", auth.validar, ctrlAluno.buscarMensalidadesDoAluno);
rotaColaborador.get("/aluno/:id/notas", auth.validar, ctrlAluno.buscarNotasDoAluno);
rotaColaborador.delete("/excluirAluno/:id", auth.validar, ctrlAluno.excluirAluno);
rotaColaborador.get("/verificarCpfAluno/:cpf", auth.validar, ctrlAluno.verificarCpfAluno);
rotaColaborador.put("/ativarAluno/:id", auth.validar, ctrlAluno.ativarAluno);


//Disciplinas
rotaColaborador.get("/listaDisciplina", auth.validar, ctrlDisciplina.listarDisciplinas);
rotaColaborador.get("/cadastrarDisciplina", auth.validar, ctrlDisciplina.cadastrarDisciplinaView);
rotaColaborador.post("/cadastrarDisciplina", auth.validar, ctrlDisciplina.cadastrarDisciplina);
//Disciplina
rotaColaborador.get("/listaDiscTurma", auth.validar, ctrlDisciplina.listarTurmaDisciplina);
rotaColaborador.get("/relatorioDisciplina", auth.validar, ctrlDisciplina.relatorioDisciplinas);
rotaColaborador.get("/adicionarDisciplina", auth.validar, ctrlDisciplina.adicionarDisciplinasView);
rotaColaborador.post("/adicionarDisciplina", auth.validar, ctrlDisciplina.adicionarDisciplinas);
rotaColaborador.get("/listaDiscProfessor", auth.validar, ctrlDisciplina.listarProfessorDisciplina);
rotaColaborador.get("/adicionarDisciplinaPro", auth.validar, ctrlDisciplina.adicionarDisciplinasProView);
rotaColaborador.post("/adicionarDisciplinaPro", auth.validar, ctrlDisciplina.adicionarDisciplinasPro);
// Rotas de relacionamento da disciplina
rotaColaborador.get("/listaDiscProfessor", auth.validar, ctrlDisciplina.listarProfessorDisciplina);

rotaColaborador.get("/disciplina/atividades/:id", auth.validar, ctrlDisciplina.buscarAtividadesDaDisciplina);
rotaColaborador.get("/disciplina/horarios/:id", auth.validar, ctrlDisciplina.buscarHorariosDaDisciplina);
rotaColaborador.get("/disciplina/notas/:id", auth.validar, ctrlDisciplina.buscarNotasDaDisciplina);
rotaColaborador.get("/disciplina/professores/:id", auth.validar, ctrlDisciplina.buscarProfessoresDaDisciplina);
rotaColaborador.get("/disciplina/turmaDisciplinas/:id", auth.validar, ctrlDisciplina.buscarTurmasDaDisciplina);
// Rota de exclusão de disciplina
rotaColaborador.delete("/excluirDisciplina/:id", auth.validar, ctrlDisciplina.excluirDisciplina);
rotaColaborador.get('/adicionarDiscTurma',auth.validar,ctrlTurma.adicionarDisciplinaView);
rotaColaborador.post('/adicionarDiscTurma',auth.validar,ctrlTurma.adicionarDisciplinas);

//Professores
rotaColaborador.get("/listaProfessor", auth.validar, ctrlProfessor.listarProfessores);
rotaColaborador.get("/cadastrarProfessor", auth.validar, ctrlProfessor.cadastrarProfessorView);
rotaColaborador.post("/cadastrarProfessor", auth.validar, ctrlProfessor.cadastrarProfessor);
rotaColaborador.get("/relatorioProfessor", auth.validar, ctrlProfessor.relatorioProfessores);
// Rotas principais de Professor
rotaColaborador.get("/listaProfessor", auth.validar, ctrlProfessor.listarProfessores);
rotaColaborador.get("/cadastrarProfessor", auth.validar, ctrlProfessor.cadastrarProfessorView);
rotaColaborador.post("/cadastrarProfessor", auth.validar, ctrlProfessor.cadastrarProfessor);

// Rotas para buscar relações do professor (para modal de listagem e confirmação de exclusão)
rotaColaborador.get("/professor/atividades/:id", auth.validar, ctrlProfessor.listarAtividadesProfessor);
rotaColaborador.get("/professor/disciplinas/:id", auth.validar, ctrlProfessor.listarDisciplinasProfessor);
rotaColaborador.get('/professor/temRelacoes/:id', ctrlProfessor.temRelacoes);
rotaColaborador.get('/verificarCpf/:cpf', ctrlProfessor.verificarCpf);
rotaColaborador.get('/verificarEmail/:email', ctrlProfessor.verificarEmail);
// Rota para exclusão do professor (que deve checar antes as relações)
rotaColaborador.delete("/excluirProfessor/:id", auth.validar, ctrlProfessor.excluirProfessor);


// Turmas
rotaColaborador.get("/listaTurma", auth.validar, ctrlTurma.listarTurmas);
rotaColaborador.get("/cadastrarTurma", auth.validar, ctrlTurma.cadastrarTurmaView);
rotaColaborador.post("/cadastrarTurma", auth.validar, ctrlTurma.cadastrarTurma);
rotaColaborador.get("/relatorioTurma", auth.validar, ctrlTurma.relatorioTurmas);
rotaColaborador.delete("/excluirTurma/:id", auth.validar, ctrlTurma.excluirTurma);
// Rotas para buscar relações da turma
rotaColaborador.get("/turma/atividade/:id", auth.validar, ctrlTurma.buscarAtividadesDaTurma);
rotaColaborador.get("/turma/horarios/:id", auth.validar, ctrlTurma.buscarHorariosDaTurma);
rotaColaborador.get("/turma/matriculas/:id", auth.validar, ctrlTurma.buscarMatriculasDaTurma);
rotaColaborador.get("/turma/disciplinas/:id", auth.validar, ctrlTurma.buscarDisciplinasDaTurma);
// **Salas**
// página única de gerenciar (listagem + cadastro)
rotaColaborador.get ('/gerenciar',     auth.validar, ctrlSala.gerenciar);
rotaColaborador.post ('/gerenciar',    auth.validar, ctrlSala.cadastrarSala);
// **Editar sala** (PUT    /colaborador/editarSala/:id)
rotaColaborador.put  ('/editarSala/:id',    auth.validar, ctrlSala.editarSala);
// exclusão e modal de turmas continuam separados
rotaColaborador.delete('/excluirSala/:id', auth.validar, ctrlSala.excluirSala);
rotaColaborador.get   ('/sala/turmas/:id', auth.validar, ctrlSala.buscarTurmasPorSala);

//Series
rotaColaborador.get("/listaSerie", auth.validar, ctrlSerie.listarSeries);
rotaColaborador.get("/cadastrarSerie", auth.validar, ctrlSerie.cadastrarSerieView);
rotaColaborador.post("/cadastrarSerie", auth.validar, ctrlSerie.cadastrarSerie);
rotaColaborador.get("/relatorioSerie", auth.validar, ctrlSerie.relatorioSeries);
rotaColaborador.delete("/excluirSerie/:id", auth.validar, ctrlSerie.excluirSerie);
// Rotas para buscar relações da série
rotaColaborador.get('/serie/grade/:id', auth.validar, ctrlSerie.buscarGradeCurricular);
rotaColaborador.get('/serie/matriculas/:id', auth.validar, ctrlSerie.buscarMatriculas);
rotaColaborador.get('/serie/turmas/:id', auth.validar, ctrlSerie.buscarTurmas);


//Ano Letivo
rotaColaborador.get("/listaAnoLetivo", auth.validar, ctrlAnoLetivo.listarAnosLetivos);
rotaColaborador.get("/cadastrarAnoLetivo", auth.validar, ctrlAnoLetivo.cadastrarAnoLetivoView);
rotaColaborador.post("/cadastrarAnoLetivo", auth.validar, ctrlAnoLetivo.cadastrarAnoLetivo);
rotaColaborador.delete("/excluirAnoletivo/:id", auth.validar, ctrlAnoLetivo.excluirAnoLetivo);

//Matricula
rotaColaborador.get("/efetuarMatricula", auth.validar, ctrl.efetuarMatriculaView);
rotaColaborador.post("/efetuarMatricula", auth.validar, ctrl.efetuarMatricula);



module.exports = rotaColaborador;
