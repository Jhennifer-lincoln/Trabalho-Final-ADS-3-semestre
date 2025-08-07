const SalaModel   = require('../models/salaModel');
const TurmaModel  = require('../models/turmaModel');
const Database    = require('../utils/database');

class SalaController {
  // GET /colaborador/gerenciar
  async gerenciar(req, res) {
    try {
      const salas = await new SalaModel().listar();
      res.render('sala/gerenciar.ejs', {
        salas,
        mensagem: null,
        dadosForm: {},
        formEnviado: false
      });
    } catch (error) {
      console.error('Erro ao carregar gerenciar:', error);
      res.render('sala/gerenciar.ejs', {
        salas: [],
        mensagem: { tipo: 'erro', texto: 'Erro ao carregar lista de salas.' },
        dadosForm: {},
        formEnviado: false
      });
    }
  }

  // POST /colaborador/gerenciar
  async cadastrarSala(req, res) {
    const { nome } = req.body;
    let mensagem = null;
    let formEnviado = true;
    let dadosForm = { nome };

    if (!nome || !nome.trim()) {
      mensagem = { tipo: 'erro', texto: 'Informe o nome da sala!' };
    } else {
      const nomeTrim = nome.trim();
      try {
        const salaModel = new SalaModel();
        const todas = await salaModel.listar();
        if (todas.some(s => s.nome.toLowerCase() === nomeTrim.toLowerCase())) {
          mensagem = { tipo: 'erro', texto: 'Já existe uma sala com este nome.' };
        } else {
          salaModel.nome = nomeTrim;
          const resultado = await salaModel.gravar();
          if (resultado > 0) {
            mensagem = { tipo: 'sucesso', texto: 'Sala cadastrada com sucesso!' };
            dadosForm = {};
            formEnviado = false;
          } else {
            mensagem = { tipo: 'erro', texto: 'Erro ao inserir a sala no banco.' };
          }
        }
      } catch (error) {
        console.error('Erro ao cadastrar sala:', error);
        mensagem = { tipo: 'erro', texto: 'Erro interno ao cadastrar sala.' };
      }
    }

    try {
      const salas = await new SalaModel().listar();
      res.render('sala/gerenciar.ejs', { salas, mensagem, dadosForm, formEnviado });
    } catch (error) {
      console.error('Erro ao recarregar lista após cadastro:', error);
      res.render('sala/gerenciar.ejs', {
        salas: [],
        mensagem: { tipo: 'erro', texto: 'Erro ao atualizar lista de salas.' },
        dadosForm,
        formEnviado
      });
    }
  }

  // PUT /colaborador/editarSala/:id
  async editarSala(req, res) {
    const id = req.params.id;
    const { nome } = req.body;
    if (!nome || !nome.trim()) {
      return res.json({ ok: false, msg: 'Nome inválido.' });
    }
    const nomeTrim = nome.trim();
    try {
      const db = new Database();
      const rows = await db.ExecutaComandoNonQuery(
        'UPDATE Sala SET Nome = ? WHERE ID_sala = ?',
        [nomeTrim, id]
      );
      return res.json({
        ok: rows > 0,
        msg: rows > 0 ? 'Sala atualizada com sucesso.' : 'Nenhuma alteração feita.'
      });
    } catch (error) {
      console.error('Erro ao editar sala:', error);
      return res.status(500).json({ ok: false, msg: 'Erro interno ao editar sala.' });
    }
  }

  // DELETE /colaborador/excluirSala/:id
  async excluirSala(req, res) {
    const id = req.params.id;
    try {
      if (await new TurmaModel().buscarPorSala(id)) {
        return res.json({ ok: false, msg: 'Existem turmas nesta sala.' });
      }
      const rows = await new Database().ExecutaComandoNonQuery(
        'DELETE FROM Sala WHERE ID_sala = ?', [id]
      );
      return res.json({ ok: rows > 0, msg: rows > 0 ? 'Sala excluída com sucesso.' : 'Erro ao excluir sala.' });
    } catch (error) {
      console.error('Erro ao excluir sala:', error);
      return res.status(500).json({ ok: false, msg: 'Erro interno ao excluir sala.' });
    }
  }

  // GET /colaborador/sala/turmas/:id
  async buscarTurmasPorSala(req, res) {
    const id = req.params.id;
    try {
      const turmas = await new Database().ExecutaComando(
        `SELECT t.ID_turma AS id, t.Nome AS nome FROM Turma t WHERE t.Sala_ID = ? ORDER BY t.Nome`,
        [id]
      );
      return res.json(turmas);
    } catch (error) {
      console.error('Erro ao buscar turmas por sala:', error);
      return res.status(500).json({ error: 'Erro ao buscar turmas na sala.' });
    }
  }
}

module.exports = SalaController;
