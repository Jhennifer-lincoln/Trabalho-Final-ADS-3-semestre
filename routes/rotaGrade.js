const express = require("express");
const AutenticacaoMiddlewares = require("../middlewares/autenticacaoMiddlewares");
const GradeCurricularController = require("../controller/GradeCurricularController");

const rotaGradeCurricular = express.Router();
const auth = new AutenticacaoMiddlewares();
const ctrlGrade = new GradeCurricularController();

// Todas as rotas protegidas
rotaGradeCurricular.get("/", auth.validar, ctrlGrade.listar.bind(ctrlGrade));
rotaGradeCurricular.get("/gerenciar", auth.validar, ctrlGrade.gerenciarView.bind(ctrlGrade)); // View de cadastro
rotaGradeCurricular.post("/", auth.validar, ctrlGrade.gravar.bind(ctrlGrade));
rotaGradeCurricular.get("/:id", auth.validar, ctrlGrade.obter.bind(ctrlGrade));
rotaGradeCurricular.put("/:id", auth.validar, ctrlGrade.atualizar.bind(ctrlGrade));
rotaGradeCurricular.delete("/:id", auth.validar, ctrlGrade.excluir.bind(ctrlGrade));


module.exports = rotaGradeCurricular;
