const express = require("express");
const AutenticacaoMiddlewares = require("../middlewares/autenticacaoMiddlewares");
const MaterialController = require("../controller/materialController");

const rotaMaterial = express.Router();
const auth = new AutenticacaoMiddlewares();
const ctrlMaterial = new MaterialController();

// Protegidas com autenticação

rotaMaterial.get("/relatorio", auth.validar, ctrlMaterial.relatorioHTML.bind(ctrlMaterial));
rotaMaterial.get("/relatorio/pdf", auth.validar, ctrlMaterial.relatorioPDF.bind(ctrlMaterial));
rotaMaterial.get("/relatorio/excel", auth.validar, ctrlMaterial.relatorioExcel.bind(ctrlMaterial));
rotaMaterial.get("/", auth.validar, ctrlMaterial.listar.bind(ctrlMaterial));
rotaMaterial.get("/gerenciar", auth.validar, ctrlMaterial.gerenciarView.bind(ctrlMaterial));
rotaMaterial.get("/:id", auth.validar, ctrlMaterial.obterPorId.bind(ctrlMaterial));
rotaMaterial.post("/", auth.validar, ctrlMaterial.criar.bind(ctrlMaterial));
rotaMaterial.put("/:id/estoque", auth.validar, ctrlMaterial.atualizarEstoque.bind(ctrlMaterial));
rotaMaterial.delete('/:id', auth.validar, ctrlMaterial.deletar.bind(ctrlMaterial));



module.exports = rotaMaterial;
