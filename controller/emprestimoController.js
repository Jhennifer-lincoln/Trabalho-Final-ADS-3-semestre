
const EmprestimoModel = require("../models/EmprestimoModel");
const Database = require("../utils/database");

class EmprestimoController {
  async listar(req, res) {
    try {
      const emprestimo = new EmprestimoModel();
      const lista = await emprestimo.listar();
      res.status(200).json(lista);
    } catch (error) {
      res.status(500).json({ erro: "Erro ao listar empréstimos.", detalhes: error.message });
    }
  }

  // Método para lançar uso do material
  async lancarUso(req, res) {
    try {
      const material_id = req.params.id;
      const { quantidade, solicitado_por_id, autorizado_por_id } = req.body;

      if (!quantidade || !solicitado_por_id || !autorizado_por_id) {
        return res.status(400).json({ erro: "Campos obrigatórios faltando." });
      }

      const quantidadeNum = Number(quantidade);
      if (isNaN(quantidadeNum) || quantidadeNum <= 0) {
        return res.status(400).json({ erro: "Quantidade inválida." });
      }

      // Verificar se material existe e quantidade suficiente
      const db = new Database();
      const materiais = await db.ExecutaComando("SELECT quantidade FROM Material WHERE ID_material = ?", [material_id]);

      if (materiais.length === 0) {
        return res.status(404).json({ erro: "Material não encontrado." });
      }

      const estoqueAtual = materiais[0].quantidade;

      if (quantidadeNum > estoqueAtual) {
        return res.status(400).json({ erro: "Quantidade solicitada maior que o estoque disponível." });
      }

      // Criar objeto emprestimo
      const emprestimo = new EmprestimoModel(null, material_id, quantidadeNum, null, solicitado_por_id, autorizado_por_id);

      // Gravar no banco
      await emprestimo.gravar();

      // Atualizar estoque do material
      await db.ExecutaComandoNonQuery("UPDATE Material SET quantidade = quantidade - ? WHERE ID_material = ?", [
        quantidadeNum,
        material_id,
      ]);

      return res.status(201).json({ mensagem: "Uso registrado com sucesso." });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ erro: "Erro ao registrar uso.", detalhes: error.message });
    }
  }
}



module.exports = EmprestimoController;
