const AnoLetivoModel = require('../models/anoLetivoModel');

class AnoLetivoController {
    async listarAnosLetivos(req, res) {
        try {
            const anoLetivoModel = new AnoLetivoModel();
            const anosLetivos = await anoLetivoModel.listar();
            res.render("anoLetivo/listaAnoLetivo.ejs", { anosLetivos });
        } catch (error) {
            console.error("Erro ao listar anos letivos:", error);
            res.render("colaborador/colaborador.ejs", {
                anosLetivos: [],
                mensagem: "Erro ao carregar a lista de anos letivos."
            });
        }
    }

    async cadastrarAnoLetivoView(req, res) {
        res.render('anoLetivo/cadastroAnoLetivo', {
            ano: '',
            diasLetivo: '',
            mensagem: null
        });
    }

    async cadastrarAnoLetivo(req, res) {
        const ano = parseInt(req.body.ano, 10);
        const diasLetivo = parseInt(req.body.diasLetivo, 10);

        if (
            !isNaN(ano) && !isNaN(diasLetivo) &&
            ano >= 2000 && ano <= 2100 &&
            diasLetivo >= 100 && diasLetivo <= 365
        ) {
            try {
                const anoLetivo = new AnoLetivoModel();
                anoLetivo.ano = ano;
                anoLetivo.diasLetivo = diasLetivo;

                const sucesso = await anoLetivo.gravar();

                if (sucesso) {
                    res.send({ ok: true, msg: "Ano Letivo cadastrado com sucesso!" });
                } else {
                    res.send({ ok: false, msg: "Erro ao inserir o ano letivo no banco de dados!" });
                }
            } catch (error) {
                console.error("Erro ao cadastrar ano letivo:", error);
                if (error.code === 'ER_DUP_ENTRY') {
                    res.send({ ok: false, msg: "Ano letivo já cadastrado no banco." });
                } else {
                    res.send({ ok: false, msg: "Erro no servidor!" });
                }
            }
        } else {
            res.send({
                ok: false,
                msg: "Ano deve estar entre 2000 e 2100. Dias letivos entre 100 e 365."
            });
        }
    }

    async excluirAnoLetivo(req, res) {
        try {
            const id = req.params.id;
            const model = new AnoLetivoModel();

            const emUso = await model.verificarAnoLetivoEmUso(id);
            if (emUso) {
                return res.json({
                    ok: false,
                    msg: "Este ano letivo está em uso e não pode ser excluído."
                });
            }

            const sucesso = await model.excluir(id);

            if (sucesso) {
                res.json({ ok: true, msg: "Ano letivo excluído com sucesso." });
            } else {
                console.error("Erro no excluirAnoLetivo: exclusão não realizada.");
                res.json({ ok: false, msg: "Erro ao excluir ano letivo." });
            }
        } catch (error) {
            console.error("Erro no excluirAnoLetivo:", error);
            res.json({ ok: false, msg: "Erro ao excluir ano letivo.", error: error.message });
        }
    }
}

module.exports = AnoLetivoController;
