const express = require("express");
const AlunoController = require("../controller/alunoController");
const AutenticacaoMiddlewares = require("../middlewares/autenticacaoMiddlewares");
const upload = require("../config/multer");

const rotaAluno = express.Router();

const ctrl = new AlunoController();
let auth = new AutenticacaoMiddlewares();

rotaAluno.get("/", auth.validar, ctrl.alunoView);

rotaAluno.post("/entregarAtividade", auth.validar, upload.single("arquivo"), ctrl.entregarAtividade);
rotaAluno.get("/visualizarAtividade/:id", auth.validar, ctrl.visualizarAtividade);
rotaAluno.get("/notas", auth.validar, ctrl.notasView);
rotaAluno.get("/notas/disciplina", auth.validar, ctrl.listarNotasPorDisciplina);



module.exports = rotaAluno;
