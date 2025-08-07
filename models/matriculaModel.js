const Database = require("../utils/database");

class MatriculaModel {
    #id_matricula;
    #aluno_id;
    #serie_id;
    #turma_id;
    #sala_id;
    #anoLetivo_id;
    #data_matricula;

    get id_matricula() { return this.#id_matricula; }
    set id_matricula(value) { this.#id_matricula = value; }

    get aluno_id() { return this.#aluno_id; }
    set aluno_id(value) { this.#aluno_id = value; }

    get serie_id() { return this.#serie_id; }
    set serie_id(value) { this.#serie_id = value; }

    get turma_id() { return this.#turma_id; }
    set turma_id(value) { this.#turma_id = value; }

    get sala_id() { return this.#sala_id; }
    set sala_id(value) { this.#sala_id = value; }

    get anoLetivo_id() { return this.#anoLetivo_id; }
    set anoLetivo_id(value) { this.#anoLetivo_id = value; }

    get data_matricula() { return this.#data_matricula; }
    set data_matricula(value) { this.#data_matricula = value; }

    constructor(id_matricula, aluno_id, serie_id, turma_id, sala_id, anoLetivo_id, data_matricula) {
        this.#id_matricula = id_matricula;
        this.#aluno_id = aluno_id;
        this.#serie_id = serie_id;
        this.#turma_id = turma_id;
        this.#sala_id = sala_id;
        this.#anoLetivo_id = anoLetivo_id;
        this.#data_matricula = data_matricula;
    }

    async obter(id) {
        const sql = "SELECT * FROM Matricula WHERE ID_matricula = ?";
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql, [id]);

        if (rows.length === 0) return null;

        const row = rows[0];
        return new MatriculaModel(
            row["ID_matricula"],
            row["Aluno_ID"],
            row["Serie_ID"],
            row["Turma_ID"],
            row["Sala_ID"],
            row["AnoLetivo_ID"],
            row["Data_matricula"]
        );
    }

    async gravar() {
    const banco = new Database();

    // 1) Checa se já existe matrícula para esse aluno/turma/ano
    const checkSql = `
      SELECT COUNT(*) AS total 
      FROM Matricula 
      WHERE Aluno_ID = ? AND Turma_ID = ? AND AnoLetivo_ID = ?
    `;
    const checkRows = await banco.ExecutaComando(checkSql, [
      this.#aluno_id,
      this.#turma_id,
      this.#anoLetivo_id
    ]);

    if (checkRows[0].total > 0) {
      // Já existe
      const err = new Error("Este aluno já está matriculado nesta turma para este ano letivo.");
      err.code = "DUPLICATE_MATRICULA";
      throw err;
    }

    // 2) Se não existe, faz o INSERT
    const insertSql = `
      INSERT INTO Matricula 
        (Aluno_ID, Serie_ID, Turma_ID, Sala_ID, AnoLetivo_ID, Data_matricula)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    return await banco.ExecutaComandoNonQuery(insertSql, [
      this.#aluno_id,
      this.#serie_id,
      this.#turma_id,
      this.#sala_id,
      this.#anoLetivo_id,
      this.#data_matricula
    ]);
  }

    
    async listar() {
        const sql = "SELECT * FROM Matricula";
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql);

        let lista = [];
        for (let i = 0; i < rows.length; i++) {
            lista.push(new MatriculaModel(
                rows[i]["ID_matricula"],
                rows[i]["Aluno_ID"],
                rows[i]["Serie_ID"],
                rows[i]["Turma_ID"],
                rows[i]["Sala_ID"],
                rows[i]["AnoLetivo_ID"],
                rows[i]["Data_matricula"]
            ));
        }
        return lista;
    }

    async obterPorAluno(idAluno) {
        const banco = new Database();
        const sql = `SELECT * FROM Matricula WHERE Aluno_ID = ? LIMIT 1`;
    
        try {
            const resultado = await banco.ExecutaComando(sql, [idAluno]);
            if (resultado.length === 0) return null;
            return resultado[0];
        } catch (error) {
            console.error("Erro ao obter matrícula do aluno:", error);
            return null;
        }
    }
}

module.exports = MatriculaModel;
