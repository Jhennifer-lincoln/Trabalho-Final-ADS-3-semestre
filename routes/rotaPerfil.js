// routes/rotaPerfil.js
const express = require('express');
const router = express.Router();
const AutenticacaoMiddlewares = require("../middlewares/autenticacaoMiddlewares");
let auth = new AutenticacaoMiddlewares();

const AlunoModel = require("../models/alunoModel");
const ProfessorModel = require("../models/professorModel");
const ColaboradorModel = require("../models/colaboradorModel");
const ResponsavelModel = require("../models/responsavelModel");

router.get("/perfil", auth.validar, async (req, res) => {
  const perfil = req.cookies.usuarioPerfil;
  const id = req.cookies.usuarioLogado;

  let dados = {};
  if (perfil === "aluno") {
    const alunoModel = new AlunoModel();
    const listaAluno = await alunoModel.obterDetalhado(id);
    dados = listaAluno[0];

    // Buscar responsável, se houver
    if (dados.responsavel_id) {
      const responsavelModel = new ResponsavelModel();
      const responsavel = await responsavelModel.obter(dados.responsavel_id);
      dados.responsavel = responsavel[0];
    }

  } else if (perfil === "professor") {
    const professorModel = new ProfessorModel();
    const listaProf = await professorModel.obter(id);
    dados = listaProf[0];

  } else if (perfil === "colaborador") {
    const colaboradorModel = new ColaboradorModel();
    const listaColab = await colaboradorModel.obter(id);
    dados = listaColab[0];
  }

  res.render("perfil/visualizarPerfil", {
    tipo: perfil,
    dados
  });
});

module.exports = router;
