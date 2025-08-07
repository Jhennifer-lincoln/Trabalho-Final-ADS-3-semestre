const Database = require("../utils/database");

class AtividadeModel {
    #id_atividade;
    #titulo;
    #descricao;
    #data_entrega;
    #id_professor;
    #id_turma;
    #id_disciplina;

    get id_atividade() { return this.#id_atividade; }
    set id_atividade(value) { this.#id_atividade = value; }

    get titulo() { return this.#titulo; }
    set titulo(value) { this.#titulo = value; }

    get descricao() { return this.#descricao; }
    set descricao(value) { this.#descricao = value; }

    get data_entrega() { return this.#data_entrega; }
    set data_entrega(value) { this.#data_entrega = value; }

    get id_professor() { return this.#id_professor; }
    set id_professor(value) { this.#id_professor = value; }

    get id_turma() { return this.#id_turma; }
    set id_turma(value) { this.#id_turma = value; }

    get id_disciplina() { return this.#id_disciplina; }
    set id_disciplina(value) { this.#id_disciplina = value; }

    constructor(id_atividade, titulo, descricao, data_entrega, id_professor, id_turma, id_disciplina) {
        this.#id_atividade = id_atividade;
        this.#titulo = titulo;
        this.#descricao = descricao;
        this.#data_entrega = data_entrega;
        this.#id_professor = id_professor;
        this.#id_turma = id_turma;
        this.#id_disciplina = id_disciplina;
    }

    async gravar() {
        const sql = `INSERT INTO Atividade (Titulo, Descricao, Data_entrega, ID_professor, ID_turma, ID_disciplina)
                     VALUES (?, ?, ?, ?, ?, ?)`;
        const db = new Database();

        try {
            return await db.ExecutaComandoNonQuery(sql, [
                this.#titulo,
                this.#descricao,
                this.#data_entrega,
                this.#id_professor,
                this.#id_turma,
                this.#id_disciplina
            ]);
        } catch (error) {
            console.error("Erro ao cadastrar atividade:", error);
            return false;
        }
    }

    async listar() {
        const sql = `
            SELECT 
                a.ID_atividade,
                a.Titulo,
                a.Descricao,
                a.Data_entrega,
                p.Nome AS Professor,
                t.Nome AS Turma,
                d.Nome AS Disciplina
            FROM Atividade a
            INNER JOIN Professor p ON a.ID_professor = p.ID_professor
            INNER JOIN Turma t ON a.ID_turma = t.ID_turma
            INNER JOIN Disciplina d ON a.ID_disciplina = d.ID_disciplina
            ORDER BY a.Data_entrega DESC
        `;
        const db = new Database();

        try {
            return await db.ExecutaComando(sql);
        } catch (error) {
            console.error("Erro ao listar atividades:", error);
            return [];
        }
    }

    async obterPorTurma(turmaId) {
        const sql = `
            SELECT 
                a.ID_atividade,
                a.Titulo,
                a.Descricao,
                a.Data_entrega,
                d.Nome AS Disciplina
            FROM Atividade a
            INNER JOIN Disciplina d ON a.ID_disciplina = d.ID_disciplina
            WHERE a.ID_turma = ?
        `;
        const db = new Database();

        try {
            return await db.ExecutaComando(sql, [turmaId]);
        } catch (error) {
            console.error("Erro ao obter atividades por turma:", error);
            return [];
        }
    }

    async listarPendentesPorDisciplinaETurma(idDisciplina, idTurma) {
        const db = new Database();
        const sql = `
            SELECT * FROM Atividade 
            WHERE id_disciplina = ? 
            AND id_turma = ? 
            AND data_entrega >= CURDATE()
        `;
        try {
            return await db.ExecutaComando(sql, [idDisciplina, idTurma]);
        } catch (error) {
            console.error("Erro ao buscar atividades pendentes:", error);
            return [];
        }
    }

    async obterDetalhes(idAtividade) {
        const db = new Database();
        const sql = `
            SELECT a.ID_atividade, a.Titulo, a.Descricao, a.Data_entrega,
                   d.Nome AS Disciplina, t.Nome AS Turma
            FROM Atividade a
            INNER JOIN Disciplina d ON a.ID_disciplina = d.ID_disciplina
            INNER JOIN Turma t ON a.ID_turma = t.ID_turma
            WHERE a.ID_atividade = ?
        `;
        const resultados = await db.ExecutaComando(sql, [idAtividade]);
        return resultados[0];
    }

    async buscarPorId(id) {
        const db = new Database();
        const sql = `
            SELECT a.*, t.Nome AS Turma
            FROM Atividade a
            LEFT JOIN Turma t ON a.ID_turma = t.ID_turma
            WHERE a.ID_atividade = ?
        `;
        const resultados = await db.ExecutaComando(sql, [id]);
        return resultados[0]; // Retorna apenas o primeiro (e único)
    }

 

    async listarPorDisciplina(id_disciplina) {
        const db = new Database();
        const sql = `
             SELECT 
            a.ID_atividade,
            a.Titulo,
            a.Descricao,
            a.Data_entrega,
            t.Nome AS turma
        FROM Atividade a
        JOIN Turma t ON a.ID_turma = t.ID_turma
        WHERE a.ID_disciplina = ?
        ORDER BY a.Data_entrega DESC
        `;
        return await db.ExecutaComando(sql, [id_disciplina]);
    }
    
    async listarAtividadesPorDisciplinaETurma(id_disciplina, id_turma) {
    const db = new Database();
    const sql = `
        SELECT * FROM Atividade
        WHERE ID_disciplina = ? AND ID_turma = ?
    `;
    return await db.ExecutaComando(sql, [id_disciplina, id_turma]);
}

    
}

module.exports = AtividadeModel;
