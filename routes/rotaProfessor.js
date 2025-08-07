const express = require("express");
const ProfessorController = require("../controller/professorController");
const QuadroNotasController = require("../controller/quadroNotasController");
const AutenticacaoMiddlewares = require("../middlewares/autenticacaoMiddlewares");

const rotaProfessor = express.Router();


const ctrl = new ProfessorController();
const quadroNotasCtrl = new QuadroNotasController();



let auth = new AutenticacaoMiddlewares();

rotaProfessor.get("/", auth.validar, ctrl.professorView);
rotaProfessor.get("/cadastrarAtividade", auth.validar, ctrl.cadastrarAtividadeView);
rotaProfessor.post("/cadastrarAtividade", auth.validar, ctrl.cadastrarAtividade);
rotaProfessor.post("/avaliar", auth.validar, ctrl.avaliarEntregaAPI);
// Nova rota para exibir a nova tela de lançamento de notas (por disciplina)
rotaProfessor.get("/lancarNota", auth.validar, ctrl.lancarNotaView);

// Nova rota para salvar várias notas ao mesmo tempo
rotaProfessor.post("/salvarNotas", auth.validar, ctrl.salvarNotas);

rotaProfessor.get("/quadroNotas", auth.validar, quadroNotasCtrl.exibirQuadroNotas);
rotaProfessor.get("/atividadesDisciplina/:id_disciplina", auth.validar, ctrl.listarAtividades);
rotaProfessor.get("/entregasAtividade/:id", auth.validar, ctrl.visualizarEntregasDaAtividade);



module.exports = rotaProfessor;


