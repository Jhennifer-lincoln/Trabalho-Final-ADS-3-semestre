const SerieModel = require('../models/SerieModel');
const AnoLetivoModel = require('../models/anoLetivoModel');

class SerieController {
    async listarSeries(req, res) {
        try {
            const serieModel = new SerieModel();
            const series = await serieModel.listar();
            res.render("serie/listaSerie.ejs", { series });
        } catch (error) {
            console.error("Erro ao listar séries:", error);
            res.render("colaborador/colaborador.ejs", { series: [], mensagem: "Erro ao carregar a lista de séries." });
        }
    }
    async relatorioSeries(req, res) {
  try {
    const model = new SerieModel();
    const dados = await model.listarRelatorio();
    res.render("serie/relatorioSerie", {
  dados,
  titulo: "Relatório de Séries",
  usuario: req.session?.usuario || null
});


  } catch (erro) {
    res.status(500).send("Erro ao gerar relatório: " + erro);
  }
}

    async cadastrarSerieView(req, res) {
        const anoLetivoModel = new AnoLetivoModel();
        const anosLetivos = await anoLetivoModel.listar(); 
        res.render('serie/cadastroSerie.ejs', { anosLetivos }); 
    }

    async cadastrarSerie(req, res) {
        const { nome, descricao, anoLetivo_id } = req.body;

        if (nome && descricao && anoLetivo_id) {
            try {
                const nomeFormatado = nome.trim();
                const descricaoFormatada = descricao.trim();

                const serieModel = new SerieModel();
                const serieExistente = await serieModel.buscarPorNomeEAno(nomeFormatado, anoLetivo_id);

                if (serieExistente) {
                    return res.send({ ok: false, msg: "Já existe uma série com esse nome no ano letivo selecionado!" });
                }

                serieModel.nome = nomeFormatado;
                serieModel.descricao = descricaoFormatada;
                serieModel.anoLetivo_id = anoLetivo_id;

                const sucesso = await serieModel.gravar();

                if (sucesso) {
                    res.send({ ok: true, msg: "Série cadastrada com sucesso!" });
                } else {
                    res.send({ ok: false, msg: "Erro ao inserir a série no banco de dados!" });
                }
            } catch (error) {
                console.error("Erro ao cadastrar série:", error);
                res.send({ ok: false, msg: "Erro ao cadastrar série no sistema!" });
            }
        } else {
            res.send({ ok: false, msg: "As informações da série estão incorretas ou incompletas!" });
        }
    }

    async excluirSerie(req, res) {
        const id = req.params.id;
        const serieModel = new SerieModel();
      
        try {
            const temRelacionamentos = await serieModel.temRelacoes(id);

            if (temRelacionamentos) {
                return res.json({
                    ok: false,
                    msg: "Não é possível excluir a série pois existem relacionamentos ativos (turmas, disciplinas ou matrículas)."
                });
            }

            const resultado = await serieModel.excluir(id);

            return res.json({
                ok: resultado > 0,
                msg: resultado > 0 ? "Série excluída com sucesso." : "Erro ao excluir série."
            });

        } catch (error) {
            console.error("Erro ao excluir série:", error);
            return res.status(500).json({
                ok: false,
                msg: "Erro interno ao tentar excluir série."
            });
        }
    }

    async buscarGradeCurricular(req, res) {
        try {
            const serieModel = new SerieModel();
            const id = req.params.id;
            const dados = await serieModel.getGradeCurricular(id);
            res.json(dados);
        } catch (error) {
            console.error('Erro ao buscar grade curricular:', error);
            res.status(500).json({ error: 'Erro ao buscar grade curricular' });
        }
    }

    async buscarMatriculas(req, res) {
        try {
            const serieModel = new SerieModel();
            const id = req.params.id;
            const dados = await serieModel.getMatriculas(id);
            res.json(dados);
        } catch (error) {
            console.error('Erro ao buscar matrículas:', error);
            res.status(500).json({ error: 'Erro ao buscar matrículas' });
        }
    }

    async buscarTurmas(req, res) {
        try {
            const serieModel = new SerieModel();
            const id = req.params.id;
            const dados = await serieModel.getTurmas(id);
            res.json(dados);
        } catch (error) {
            console.error('Erro ao buscar turmas:', error);
            res.status(500).json({ error: 'Erro ao buscar turmas' });
        }
    }
}

module.exports = SerieController;
