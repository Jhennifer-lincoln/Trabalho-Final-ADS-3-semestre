// models/GradeCurricularModel.js
const Database = require("../utils/database");

class GradeCurricularModel {
  #id_grade;
  #serie_id;
  #anoLetivo_id;
  #disciplinas;   // array de IDs de disciplina
  #carga_horaria;

  constructor(id_grade = null, serie_id, anoLetivo_id, disciplinas = [], carga_horaria) {
    this.#id_grade      = id_grade;
    this.#serie_id      = serie_id;
    this.#anoLetivo_id  = anoLetivo_id;
    this.#disciplinas   = disciplinas.map(Number);
    this.#carga_horaria = carga_horaria;
  }

  // getters e setters (se precisar usar fora)
  get id_grade()      { return this.#id_grade; }
  get serie_id()      { return this.#serie_id; }
  get anoLetivo_id()  { return this.#anoLetivo_id; }
  get disciplinas()   { return this.#disciplinas; }
  get carga_horaria() { return this.#carga_horaria; }

  /** Insere uma nova grade e retorna o ID criado */
  async gravar() {
    const db = new Database();
    const sql = `
      INSERT INTO Grade_Curricular (Serie_ID, AnoLetivo_ID, Carga_Horaria)
      VALUES (?, ?, ?)
    `;
    await db.ExecutaComandoNonQuery(sql, [
      this.#serie_id,
      this.#anoLetivo_id,
      this.#carga_horaria
    ]);
    const [{ id }] = await db.ExecutaComando("SELECT LAST_INSERT_ID() AS id");
    return id;
  }

  /** Verifica se já existe uma grade com os mesmos serie/ano/disciplines */
  async verificarDuplicidade(serie_id, anoLetivo_id, disciplinas) {
    const db = new Database();

    // Grades possíveis
    const grades = await db.ExecutaComando(
      `SELECT ID_grade FROM Grade_Curricular
         WHERE Serie_ID = ? AND AnoLetivo_ID = ?`,
      [serie_id, anoLetivo_id]
    );

    for (const { ID_grade } of grades) {
      const rows = await db.ExecutaComando(
        `SELECT ID_disciplina FROM Grade_Disciplina
           WHERE ID_grade = ? ORDER BY ID_disciplina`,
        [ID_grade]
      );
      const idsBanco   = rows.map(r => r.ID_disciplina).sort();
      const idsEntrada = disciplinas.map(Number).sort();
      if (JSON.stringify(idsBanco) === JSON.stringify(idsEntrada)) {
        return true;
      }
    }
    return false;
  }

  /** Remove todos os vínculos de disciplina para esta grade */
  async excluirDisciplinasAntigas() {
    if (!this.#id_grade) return;
    const db = new Database();
    await db.ExecutaComandoNonQuery(
      `DELETE FROM Grade_Disciplina WHERE ID_grade = ?`,
      [this.#id_grade]
    );
  }

  /** Insere os vínculos de disciplinas para esta grade */
  async vincularDisciplinas(id_grade = this.#id_grade) {
    if (!id_grade || !Array.isArray(this.#disciplinas)) return;
    const db = new Database();
    const sql = `INSERT INTO Grade_Disciplina (ID_grade, ID_disciplina) VALUES (?, ?)`;
    for (const discId of this.#disciplinas) {
      await db.ExecutaComandoNonQuery(sql, [id_grade, discId]);
    }
  }

  /** Atualiza os campos série, ano letivo e carga horária da grade */
  async atualizarCampos() {
    if (!this.#id_grade) return;
    const db = new Database();
    await db.ExecutaComandoNonQuery(
      `UPDATE Grade_Curricular
         SET Serie_ID      = ?,
             AnoLetivo_ID  = ?,
             Carga_Horaria = ?
       WHERE ID_grade = ?`,
      [this.#serie_id, this.#anoLetivo_id, this.#carga_horaria, this.#id_grade]
    );
  }

  /** Lista todas as grades com as disciplinas anexadas */
  async listar() {
    const db = new Database();
    const grades = await db.ExecutaComando(`
      SELECT g.ID_grade, g.Serie_ID, g.AnoLetivo_ID, g.Carga_Horaria,
             s.Nome AS Serie_Nome, a.Ano AS AnoLetivo_Ano
      FROM Grade_Curricular g
      JOIN Serie s       ON g.Serie_ID = s.ID_serie
      JOIN AnoLetivo a   ON g.AnoLetivo_ID = a.ID_anoLetivo
    `);

    const lista = [];
    for (const row of grades) {
      // busca disciplinas vinculadas
      const discs = await db.ExecutaComando(`
        SELECT d.ID_disciplina, d.Nome
        FROM Grade_Disciplina gd
        JOIN Disciplina d ON gd.ID_disciplina = d.ID_disciplina
        WHERE gd.ID_grade = ?
      `, [row.ID_grade]);

      lista.push({
        id_grade:     row.ID_grade,
        serie:        { id: row.Serie_ID,      nome: row.Serie_Nome },
        anoLetivo:    { id: row.AnoLetivo_ID,  ano: row.AnoLetivo_Ano },
        carga_horaria: row.Carga_Horaria,
        disciplinas:  discs.map(d => ({ ID_disciplina: d.ID_disciplina, Nome: d.Nome }))
      });
    }
    return lista;
  }
}

module.exports = GradeCurricularModel;
