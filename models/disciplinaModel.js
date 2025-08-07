const Database = require("../utils/database");

class DisciplinaModel {
    #id_disciplina;
    #nome;
    #carga_horaria;
    #descricao;

    get id_disciplina() { return this.#id_disciplina; }
    set id_disciplina(value) { this.#id_disciplina = value; }

    get nome() { return this.#nome; }
    set nome(value) { this.#nome = value; }

    get carga_horaria() { return this.#carga_horaria; }
    set carga_horaria(value) { this.#carga_horaria = value; }

    get descricao() { return this.#descricao; }
    set descricao(value) { this.#descricao = value; }

    constructor(id_disciplina, nome, carga_horaria, descricao) {
        this.#id_disciplina = id_disciplina;
        this.#nome = nome;
        this.#carga_horaria = carga_horaria;
        this.#descricao = descricao;
    }

    async obter(id) {
        const sql = "SELECT * FROM Disciplina WHERE ID_disciplina = ?";
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql, [id]);

        let lista = [];
        for (let i = 0; i < rows.length; i++) {
            lista.push(new DisciplinaModel(
                rows[i]["ID_disciplina"],
                rows[i]["Nome"],
                rows[i]["Carga_horaria"],
                rows[i]["Descricao"]
            ));
        }
        return lista;
    }

    async gravar() {
        const sql = `INSERT INTO Disciplina (Nome, Carga_horaria, Descricao) VALUES (?, ?, ?)`;
        const banco = new Database();
        return await banco.ExecutaComandoNonQuery(sql, [this.#nome, this.#carga_horaria, this.#descricao]);
    }
    async listarRelatorio() {
  const sql = `
    SELECT 
      d.ID_disciplina,
      d.Nome AS nome_disciplina,
      d.Carga_horaria,
      COUNT(DISTINCT td.Turma_ID) AS total_turmas,
      COUNT(DISTINCT m.Aluno_ID) AS total_alunos
    FROM Disciplina d
    LEFT JOIN Turma_Disciplina td ON td.Disciplina_ID = d.ID_disciplina
    LEFT JOIN Matricula m ON m.Turma_ID = td.Turma_ID
    GROUP BY d.ID_disciplina, d.Nome, d.Carga_horaria
    ORDER BY d.Nome
  `;
  const banco = new Database();
  return await banco.ExecutaComando(sql);
}

    async listar() {
        const sql = "SELECT * FROM Disciplina";
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql);

        let lista = [];
        for (let i = 0; i < rows.length; i++) {
            lista.push(new DisciplinaModel(
                rows[i]["ID_disciplina"],
                rows[i]["Nome"],
                rows[i]["Carga_horaria"],
                rows[i]["Descricao"]
            ));
        }
        return lista;
    }

    async obterPorId(id) {
        const db = new Database();
        const sql = `SELECT * FROM Disciplina WHERE id_disciplina = ?`;
        const params = [id];
        try {
            const result = await db.ExecutaComando(sql, params);
            return result[0];
        } catch (error) {
            console.error("Erro ao obter disciplina:", error);
            return null;
        }
    }

    async listarPorTurma(idTurma) {
        const db = new Database();
        const sql = `
            SELECT d.*
            FROM Disciplina d
            INNER JOIN Turma_Disciplina td ON d.ID_disciplina = td.Disciplina_ID
            WHERE td.Turma_ID = ?
        `;

        try {
            return await db.ExecutaComando(sql, [idTurma]);
        } catch (error) {
            console.error("Erro ao buscar disciplinas por turma:", error);
            return [];
        }
    }
    async listarPorAluno(idAluno) {
        const sql = `
        SELECT DISTINCT d.ID_disciplina, d.Nome
        FROM Disciplina d
        INNER JOIN Turma_Disciplina td ON td.Disciplina_ID = d.ID_disciplina
        INNER JOIN Matricula m ON m.Turma_ID = td.Turma_ID
        WHERE m.Aluno_ID = ?
    `;
        const banco = new Database();
        return await banco.ExecutaComando(sql, [idAluno]);
    }

    async buscarAtividades(idDisciplina) {
        const db = new Database();
        const sql = `
            SELECT a.*
            FROM Atividade a
            INNER JOIN Disciplina d ON a.ID_disciplina = d.ID_disciplina
            WHERE d.ID_disciplina = ?
        `;
        try {
            return await db.ExecutaComando(sql, [idDisciplina]);
        } catch (error) {
            console.error("Erro ao buscar atividades da disciplina:", error);
            return [];
        }
    }

    async buscarHorarios(idDisciplina) {
        const db = new Database();
        const sql = `
            SELECT h.*
            FROM Horario h
            INNER JOIN Disciplina d ON h.Disciplina_ID = d.ID_disciplina
            WHERE d.ID_disciplina = ?
        `;
        try {
            return await db.ExecutaComando(sql, [idDisciplina]);
        } catch (error) {
            console.error("Erro ao buscar horários da disciplina:", error);
            return [];
        }
    }

    async buscarNotas(idDisciplina) {
        const db = new Database();
        const sql = `
            SELECT n.*, a.Nome AS NomeAluno
            FROM Nota n
            INNER JOIN Disciplina d ON n.Disciplina_ID = d.ID_disciplina
            INNER JOIN Aluno a ON n.Aluno_ID = a.ID_aluno
            WHERE d.ID_disciplina = ?
        `;
        try {
            return await db.ExecutaComando(sql, [idDisciplina]);
        } catch (error) {
            console.error("Erro ao buscar notas da disciplina:", error);
            return [];
        }
    }

    async buscarProfessores(idDisciplina) {
        const db = new Database();
        const sql = `
            SELECT p.Nome, p.email
            FROM Professor p
            INNER JOIN Professor_Disciplina pd ON p.ID_professor = pd.ID_Professor
            WHERE pd.ID_Disciplina = ?
        `;

        try {
            return await db.ExecutaComando(sql, [idDisciplina]);
        } catch (error) {
            console.error("Erro ao buscar professores da disciplina:", error);
            return [];
        }
    }

    async buscarTurmas(idDisciplina) {
        const db = new Database();
        const sql = `
            SELECT 
                t.ID_turma,
                t.Nome AS NomeTurma,
                s.Nome AS NomeSerie,
                sl.Nome AS NomeSala
            FROM Turma t
            INNER JOIN Turma_Disciplina td ON t.ID_turma = td.Turma_ID
            INNER JOIN Serie s ON t.Serie_ID = s.ID_serie
            INNER JOIN Sala sl ON t.Sala_ID = sl.ID_sala
            WHERE td.Disciplina_ID = ?
        `;
        try {
            return await db.ExecutaComando(sql, [idDisciplina]);
        } catch (error) {
            console.error("Erro ao buscar turmas da disciplina:", error);
            return [];
        }
    }

    async temRelacoes(id) {
        const db = new Database();

        const consultas = [
            `SELECT 1 FROM Atividade WHERE ID_Disciplina = ? LIMIT 1`,
            `SELECT 1 FROM Horario WHERE Disciplina_ID = ? LIMIT 1`,
            `SELECT 1 FROM Nota WHERE Disciplina_ID = ? LIMIT 1`,
            `SELECT 1 FROM Professor_Disciplina WHERE ID_Disciplina = ? LIMIT 1`,
            `SELECT 1 FROM Turma_Disciplina WHERE Disciplina_ID = ? LIMIT 1`
        ];

        for (const sql of consultas) {
            const result = await db.ExecutaComando(sql, [id]);
            if (result.length > 0) {
                return true;
            }
        }

        return false;
    }

    async existe() {
        const db = new Database();
        const sql = "SELECT * FROM Disciplina WHERE nome = ?";
        const resultados = await db.ExecutaComando(sql, [this.nome]);
        return resultados.length > 0;
    }

    async excluir(id) {
        if (await this.temRelacoes(id)) {
            throw new Error("Não é possível excluir a disciplina porque há relacionamentos ativos.");
        }

        const db = new Database();
        const sql = `DELETE FROM Disciplina WHERE ID_disciplina = ?`;
        return await db.ExecutaComandoNonQuery(sql, [id]);
    }
}

module.exports = DisciplinaModel;
