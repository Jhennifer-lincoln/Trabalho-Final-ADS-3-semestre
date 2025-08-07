const Database = require("../utils/database");

class MaterialModel {
  #id;
  #nome;
  #quantidade;
  #colaborador_id;

  constructor(id = null, nome = null, quantidade = null, colaborador_id = null) {
    this.#id = id;
    this.#nome = nome;
    this.#quantidade = quantidade;
    this.#colaborador_id = colaborador_id;
  }

  get id() { return this.#id; }
  set id(value) { this.#id = value; }

  get nome() { return this.#nome; }
  set nome(value) { this.#nome = value; }

  get quantidade() { return this.#quantidade; }
  set quantidade(value) { this.#quantidade = value; }

  get colaborador_id() { return this.#colaborador_id; }
  set colaborador_id(value) { this.#colaborador_id = value; }

  async listar() {
    const sql = "SELECT * FROM Material ORDER BY nome";
    const banco = new Database();
    return await banco.ExecutaComando(sql);
  }

  async listarComColaborador() {
    const sql = `
      SELECT m.ID_material as id, m.Nome, m.Quantidade, m.Colaborador_ID, c.Nome as colaborador_nome
      FROM Material m
      LEFT JOIN Colaborador c ON m.Colaborador_ID = c.ID_Colaborador
      ORDER BY m.Nome
    `;
    const banco = new Database();
    const rows = await banco.ExecutaComando(sql);

    return rows.map(row => ({
      id: row.id,
      nome: row.Nome,
      quantidade: row.Quantidade,
      colaborador_id: row.Colaborador_ID,
      colaborador_nome: row.colaborador_nome || "Sem colaborador"
    }));
  }

  async obter(id) {
    const sql = "SELECT * FROM Material WHERE ID_material = ?";
    const banco = new Database();
    const rows = await banco.ExecutaComando(sql, [id]);

    if (rows.length === 0) return null;

    const row = rows[0];
    return new MaterialModel(row.ID_material, row.Nome, row.Quantidade, row.Colaborador_ID);
  }

  async gravar() {
    const sql = `INSERT INTO Material (nome, quantidade, colaborador_id) VALUES (?, ?, ?)`;
    const banco = new Database();
    return await banco.ExecutaComandoNonQuery(sql, [this.#nome, this.#quantidade, this.#colaborador_id]);
  }

  async atualizarEstoque() {
    const sql = "UPDATE Material SET Quantidade = ? WHERE ID_material = ?";
    const banco = new Database();
    return await banco.ExecutaComandoNonQuery(sql, [this.#quantidade, this.#id]);
  }

  async excluir(id) {
    const banco = new Database();
    const sql = `DELETE FROM Material WHERE ID_material = ?`;
    return await banco.ExecutaComandoNonQuery(sql, [id]);
  }

  async temUsoAssociado(id) {
    const banco = new Database();
    const sql = `SELECT COUNT(*) as total FROM Emprestimos WHERE material_id = ?`;
    const resultado = await banco.ExecutaComando(sql, [id]);
    return resultado[0].total > 0;
  }
 async listarEstoqueBaixo(limite = 1) {
  const banco = new Database();
  const sql = `
    SELECT 
      m.ID_material as id,
      m.Nome,
      m.Quantidade,
      c.ID_Colaborador as colaborador_id,
      c.Nome as colaborador_nome
    FROM Material m
    LEFT JOIN Colaborador c ON m.Colaborador_ID = c.ID_Colaborador
    WHERE m.Quantidade <= ?
    ORDER BY m.Quantidade ASC`;

  const rows = await banco.ExecutaComando(sql, [limite]);

  return rows.map(row => ({
    id: row.id,
    nome: row.Nome,
    quantidade: row.Quantidade,
    colaborador_id: row.colaborador_id,
    colaborador_nome: row.colaborador_nome || "Sem colaborador"
  }));
}

async listarEmprestimosDetalhado() {
  const banco = new Database();
  const sql = `
    SELECT 
      e.ID_emprestimo AS id,
      m.Nome AS material_nome,
      e.Quantidade AS quantidade,
      p.Nome AS solicitado_por_nome,
      c.Nome AS colaborador_nome,
      e.Data_emprestimo AS data
    FROM emprestimos e
    JOIN Material m     ON e.Material_ID = m.ID_material
    JOIN Professor p    ON e.solicitado_por_id = p.ID_professor
    JOIN Colaborador c  ON e.autorizado_por_id = c.ID_colaborador
    ORDER BY e.Data_emprestimo DESC
  `;

  const resultados = await banco.ExecutaComando(sql);
  return resultados.map(row => ({
    id: row.id,
    material_nome: row.material_nome,
    quantidade: row.quantidade,
    solicitado_por_nome: row.solicitado_por_nome,
    colaborador_nome: row.colaborador_nome,
    data: row.data
  }));
}



 async listarPorColaborador() {
  const banco = new Database();
  const sql = `
    SELECT 
      e.ID_emprestimo AS id,
      m.Nome AS material_nome,
      e.Quantidade AS quantidade,
      p.Nome AS solicitado_por_nome,
      c.Nome AS colaborador_nome,
      e.Data_emprestimo AS data
    FROM emprestimos e
    JOIN Material m     ON e.Material_ID = m.ID_material
    JOIN Professor p    ON e.solicitado_por_id = p.ID_professor
    JOIN Colaborador c  ON e.autorizado_por_id = c.ID_colaborador
    ORDER BY e.Data_emprestimo DESC
  `;
  return await banco.ExecutaComando(sql);
}

 /*
async valorTotalEstoque() {
  const banco = new Database();
  const sql = `
    SELECT m.ID_material as id, m.Nome, m.Quantidade, m.Valor_Unitario,
           (m.Quantidade * m.Valor_Unitario) as valor_total,
           c.ID_Colaborador as colaborador_id, c.Nome as colaborador_nome
    FROM Material m
    LEFT JOIN Colaborador c ON m.Colaborador_ID = c.ID_Colaborador
    WHERE m.Valor_Unitario IS NOT NULL
    ORDER BY valor_total DESC`;

  return await banco.ExecutaComando(sql);
}
*/

}

module.exports = MaterialModel;
