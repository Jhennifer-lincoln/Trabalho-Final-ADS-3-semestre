const express = require("express");
const AutenticacaoMiddlewares = require("../middlewares/autenticacaoMiddlewares");
const EmprestimoController = require("../controller/EmprestimoController");

const rotaEmprestimo = express.Router();
const auth = new AutenticacaoMiddlewares();
const ctrl = new EmprestimoController();

rotaEmprestimo.get("/", auth.validar, (req, res, next) => ctrl.listar(req, res, next));
rotaEmprestimo.post("/", auth.validar, (req, res, next) => ctrl.criar(req, res, next));
rotaEmprestimo.post("/material/:id/uso", auth.validar, ctrl.lancarUso.bind(ctrl));
module.exports = rotaEmprestimo;
