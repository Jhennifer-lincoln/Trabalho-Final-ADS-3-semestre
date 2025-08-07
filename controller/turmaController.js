const TurmaModel = require("../models/turmaModel");
const SerieModel = require("../models/SerieModel");
const SalaModel = require("../models/salaModel");
const AtividadeModel = require("../models/atividadeModel");
const DisciplinaModel = require("../models/disciplinaModel");

class TurmaController {

  async listarTurmas(req, res) {
  try {
    const turmaModel = new TurmaModel();
    const salaModel = new SalaModel();

    const turmas = await turmaModel.listar();
    const salas = await salaModel.listar();

    res.render("turma/listaTurma.ejs", {
      turmas,
      salas, // agora com dados reais
      mensagem: null,
      formEnviado: false,
      dadosForm: {}
    });
  } catch (error) {
    console.error("Erro ao listar turmas:", error);
    res.render("turma/listaTurma.ejs", {
      turmas: [],
      salas: [],
      mensagem: {
        tipo: "erro",
        texto: "Erro ao carregar a lista de turmas."
      },
      formEnviado: false,
      dadosForm: {}
    });
  }
}




  async cadastrarTurmaView(req, res) {
    const serieModel = new SerieModel();
    const salaModel = new SalaModel();
    const [series, salas] = await Promise.all([
      serieModel.listar(),
      salaModel.listar()
    ]);

    res.render('turma/cadastroTurma.ejs', {
      series,
      salas,
      dadosForm: {},
      mensagem: null,
      formEnviado: false
    });
  }

  async cadastrarTurma(req, res) {
    const { nome, serie_id, sala_id } = req.body;
    const serieModel = new SerieModel();
    const salaModel = new SalaModel();
    const [series, salas] = await Promise.all([
      serieModel.listar(),
      salaModel.listar()
    ]);

    if (!nome || !serie_id || !sala_id) {
      return res.render('turma/cadastroTurma.ejs', {
        series, salas,
        dadosForm: req.body,
        formEnviado: true,
        mensagem: { tipo: 'erro', texto: 'As informações da turma estão incorretas ou incompletas!' }
      });
    }

    try {
      const turmaModel = new TurmaModel();
      turmaModel.nome = nome;
      turmaModel.serie_id = serie_id;
      turmaModel.sala_id = sala_id;

      const existeTurma = await turmaModel.buscarPorNomeSerieSala();
      if (existeTurma) {
        return res.render('turma/cadastroTurma.ejs', {
          series, salas, dadosForm: req.body, formEnviado: true,
          mensagem: { tipo: 'erro', texto: 'Já existe uma turma com esse nome, série e sala!' }
        });
      }

      const salaOcupada = await turmaModel.buscarPorSala(sala_id);
      if (salaOcupada) {
        return res.render('turma/cadastroTurma.ejs', {
          series, salas, dadosForm: req.body, formEnviado: true,
          mensagem: { tipo: 'erro', texto: 'Esta sala já está ocupada por outra turma!' }
        });
      }

      const sucesso = await turmaModel.gravar();
      if (sucesso) {
        return res.render('turma/cadastroTurma.ejs', {
          series, salas, dadosForm: {}, formEnviado: false,
          mensagem: { tipo: 'sucesso', texto: 'Turma cadastrada com sucesso!' }
        });
      } else {
        return res.render('turma/cadastroTurma.ejs', {
          series, salas, dadosForm: req.body, formEnviado: true,
          mensagem: { tipo: 'erro', texto: 'Erro ao inserir a turma no banco de dados!' }
        });
      }
    } catch (error) {
      console.error("Erro ao cadastrar turma:", error);
      return res.render('turma/cadastroTurma.ejs', {
        series, salas, dadosForm: req.body, formEnviado: true,
        mensagem: { tipo: 'erro', texto: 'Erro interno ao tentar cadastrar turma.' }
      });
    }
  }

  async buscarAtividadesDaTurma(req, res) {
    try {
      const { id } = req.params;
      const atividadeModel = new AtividadeModel();
      const dados = await atividadeModel.obterPorTurma(id);
      res.json(dados);
    } catch (error) {
      console.error("Erro ao buscar atividades da turma:", error);
      res.status(500).json({ error: "Erro ao buscar atividades da turma." });
    }
  }

  async buscarHorariosDaTurma(req, res) {
    try {
      const { id } = req.params;
      const turmaModel = new TurmaModel();
      const dados = await turmaModel.buscarHorarios(id);
      res.json(dados);
    } catch (error) {
      console.error("Erro ao buscar horários da turma:", error);
      res.status(500).json({ error: "Erro ao buscar horários da turma." });
    }
  }

  async buscarMatriculasDaTurma(req, res) {
    try {
      const { id } = req.params;
      const turmaModel = new TurmaModel();
      const dados = await turmaModel.listarMatriculasPorTurma(id);
      res.json(dados);
    } catch (error) {
      console.error("Erro ao buscar matrículas da turma:", error);
      res.status(500).json({ error: "Erro ao buscar matrículas da turma." });
    }
  }

  async buscarDisciplinasDaTurma(req, res) {
    try {
      const { id } = req.params;
      const turmaModel = new TurmaModel();
      const dados = await turmaModel.listarDisciplinasPorTurma(id);
      res.json(dados);
    } catch (error) {
      console.error("Erro ao buscar disciplinas da turma:", error);
      res.status(500).json({ error: "Erro ao buscar disciplinas da turma." });
    }
  }
  async relatorioTurmas(req, res) {
    try {
      const turmaModel = new TurmaModel();
      const dados = await turmaModel.listarRelatorio();
      res.render("turma/relatorioTurma", {
        dados,
        titulo: "Relatório de Turmas",
        usuario: req.session?.usuario || null
      });
    } catch (error) {
      console.error("Erro ao gerar relatório de turmas:", error);
      res.status(500).send("Erro ao gerar relatório de turmas.");
    }
  }

  async excluirTurma(req, res) {
    const { id } = req.params;
    const turmaModel = new TurmaModel();

    try {
      const temRelacoes = await turmaModel.temRelacoes(id);
      if (temRelacoes) {
        return res.json({
          sucesso: false,
          mensagem: "Não é possível excluir a turma, pois existem relacionamentos ativos (atividades, horários, matrículas ou disciplinas)."
        });
      }

      const codigo = await turmaModel.excluir(id);
      if (codigo > 0) {
        return res.json({ sucesso: true, mensagem: "Turma excluída com sucesso." });
      } else {
        return res.json({ sucesso: false, mensagem: "Erro ao excluir turma." });
      }
    } catch (error) {
      console.error("Erro ao excluir turma:", error);
      return res.status(500).json({ sucesso: false, mensagem: "Erro interno ao tentar excluir turma." });
    }
  }



// Exibe o formulário de associação Turma ⇄ Disciplina (GET /colaborador/adicionarDiscTurma)
async adicionarDisciplinaView(req, res) {
  try {
    const turmaModel  = new TurmaModel();
    const disciplinas = await new DisciplinaModel().listar();
    const series      = await new SerieModel().listar();
    const salas       = await new SalaModel().listar();
    const turmas      = await turmaModel.listar();
    const associacoes = [];    // começa vazio

    res.render('turma/adicionarDisciplina.ejs', {
      disciplinas,
      series,
      salas,
      turmas,
      associacoes
    });
  } catch (error) {
    console.error('Erro ao abrir form de associar disciplinas:', error);
    res.status(500).send('Erro ao carregar formulário de associação.');
  }
}

// POST /colaborador/adicionarDiscTurma
async adicionarDisciplinas(req, res) {
  // DEBUG INICIAL
  console.log('---[INICIANDO adicionarDisciplinas]---');
  console.log('Headers:', req.headers);
  console.log('req.body:', req.body);

  let { turma_id, disciplinas } = req.body;
  turma_id = Number(turma_id);

  // Helper para renderizar a tela no caso de submit normal
  async function renderizaTela(mensagem, dadosForm = {}) {
    console.log('Renderizando tela (não via AJAX), mensagem:', mensagem, 'dadosForm:', dadosForm);
    const turmas      = await new TurmaModel().listar();
    const series      = await new SerieModel().listar();
    const salas       = await new SalaModel().listar();
    const disciplinasList = await new DisciplinaModel().listar();
    const associacoes = await new TurmaModel().listarAssociacoes?.() || [];
    console.log('turmas:', turmas);
    return res.render('turma/adicionarDisciplina.ejs', {
      turmas,
      series,
      salas,
      disciplinas: disciplinasList,
      associacoes,
      dadosForm,
      mensagem
    });
  }
  // Garante array de disciplinas
  let lista = [];
  if (Array.isArray(disciplinas)) {
    lista = disciplinas;
  } else if (disciplinas) {
    lista = [disciplinas];
  }
  console.log('Turma id:', turma_id, '| Disciplinas:', lista);

  // Detecta se é fetch API (AJAX)
  const isJson = req.headers['content-type'] && req.headers['content-type'].includes('application/json');
  console.log('É JSON?', isJson);

  // Validações
  if (!turma_id || isNaN(turma_id)) {
    console.log('Falha validação turma_id');
    if (isJson) return res.json({ ok: false, msg: 'Selecione uma turma antes de associar disciplinas.' });
    return await renderizaTela({ tipo: 'erro', texto: 'Selecione uma turma antes de associar disciplinas.' }, { turma_id, disciplinas: lista });
  }
  if (lista.length === 0) {
    console.log('Falha validação disciplinas');
    if (isJson) return res.json({ ok: false, msg: 'Selecione ao menos uma disciplina.' });
    return await renderizaTela({ tipo: 'erro', texto: 'Selecione ao menos uma disciplina.' }, { turma_id, disciplinas: lista });
  }

  try {
    console.log('Antes de gravar disciplinas no banco');
    const turmaModel = new TurmaModel();
    turmaModel.id_turma = turma_id;
    await turmaModel.gravarDisciplinas(lista);

    if (isJson) {
      console.log('Finalizando JSON OK!');
      return res.json({ ok: true, msg: 'Associação realizada com sucesso!' });
    }
    console.log('Finalizando via render');
    return await renderizaTela({ tipo: 'sucesso', texto: 'Associação realizada com sucesso!' }, { turma_id: '', disciplinas: [] });
  } catch (error) {
    console.error('Erro ao gravar associações:', error);
    if (isJson) {
      return res.json({ ok: false, msg: 'Erro ao associar disciplinas à turma.' });
    }
    return await renderizaTela({ tipo: 'erro', texto: 'Erro ao associar disciplinas à turma.' }, { turma_id, disciplinas: lista });
  }
}


}



module.exports = TurmaController;
