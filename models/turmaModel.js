const Database = require("../utils/database");

class TurmaModel {
    #id_turma;
    #nome;
    #serie_id;
    #sala_id;

    get id_turma() { return this.#id_turma; }
    set id_turma(value) { this.#id_turma = value; }

    get nome() { return this.#nome; }
    set nome(value) { this.#nome = value; }

    get serie_id() { return this.#serie_id; }
    set serie_id(value) { this.#serie_id = value; }

    get sala_id() { return this.#sala_id; }
    set sala_id(value) { this.#sala_id = value; }

    constructor(id_turma, nome, serie_id, sala_id) {
        this.#id_turma = id_turma;
        this.#nome = nome;
        this.#serie_id = serie_id;
        this.#sala_id = sala_id;
    }

    async obter(id) {
        const sql = "SELECT * FROM Turma WHERE ID_turma = ?";
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql, [id]);

        return rows.map(row => new TurmaModel(
            row["ID_turma"], row["Nome"], row["Serie_ID"], row["Sala_ID"]
        ));
    }
    async listarRelatorio() {
        const sql = `
            SELECT 
            t.ID_turma,
            t.Nome AS nome_turma,
            al.Ano,
            s.Nome AS nome_serie,
            COUNT(DISTINCT m.ID_matricula) AS total_alunos,
            COUNT(DISTINCT td.Disciplina_ID) AS total_disciplinas
            FROM Turma t
            LEFT JOIN Serie s ON t.Serie_ID = s.ID_serie
            LEFT JOIN AnoLetivo al ON s.AnoLetivo_ID = al.ID_anoletivo
            LEFT JOIN Matricula m ON m.Turma_ID = t.ID_turma
            LEFT JOIN Turma_Disciplina td ON td.Turma_ID = t.ID_turma
            GROUP BY t.ID_turma, t.Nome, al.Ano, s.Nome
            ORDER BY al.Ano DESC, s.Nome, t.Nome
        `;
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql);
        return rows;
        }

    async gravar() {
        const sql = `INSERT INTO Turma (ID_turma, Nome, Serie_ID, Sala_ID) VALUES (?, ?, ?, ?)`;
        const banco = new Database();
        return await banco.ExecutaComandoNonQuery(sql, [this.#id_turma, this.#nome, this.#serie_id, this.#sala_id]);
    }

    async listar() {
        const sql = `
      SELECT 
        t.ID_turma AS id,
        t.Nome AS nome,
        s.Nome AS serie_nome,
        sl.Nome AS sala_nome
      FROM Turma t
      LEFT JOIN Serie s ON t.Serie_ID = s.ID_serie
      LEFT JOIN Sala sl ON t.Sala_ID = sl.ID_sala
    `;
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql);

        return rows.map(row => ({
            id: row.id,
            nome: row.nome,
            serie_nome: row.serie_nome || 'Não Informado',
            sala_nome: row.sala_nome || 'Não Informado'
        }));
    }


    async buscarPorNomeSerieSala() {
        const sql = `
      SELECT * FROM Turma 
      WHERE Nome = ? AND Serie_ID = ? AND Sala_ID = ?
    `;
        const db = new Database();
        const rows = await db.ExecutaComando(sql, [this.#nome, this.#serie_id, this.#sala_id]);
        return rows.length > 0 ? rows[0] : null;
    }
   async buscarPorSala(sala_id) {
    const db = new Database();
    const sql = 'SELECT * FROM Turma WHERE Sala_ID = ? LIMIT 1';
    const resultados = await db.ExecutaComando(sql, [sala_id]);
    return resultados.length > 0 ? resultados[0] : null;
}

async gravarDisciplinas(disciplinas) {
    const db = new Database();

    // Verificação explícita antes de deletar/inserir!
    if (!this.id_turma || isNaN(Number(this.id_turma))) {
        console.error("ERRO: id_turma inválido ao gravar disciplinas:", this.id_turma);
        throw new Error("ID da turma inválido na gravação de disciplinas!");
    }

    try {
        console.log('GRAVANDO Disciplinas na Turma:', this.id_turma, '| Disciplinas:', disciplinas);

        await db.ExecutaComandoNonQuery(
            "DELETE FROM Turma_Disciplina WHERE turma_id = ?", 
            [this.id_turma]
        );

        for (let i = 0; i < disciplinas.length; i++) {
            const disciplinaId = Number(disciplinas[i]);
            if (!disciplinaId || isNaN(disciplinaId)) {
                console.warn("Disciplina inválida ignorada:", disciplinas[i]);
                continue; // Pula inserção inválida
            }
            await db.ExecutaComandoNonQuery(
                "INSERT INTO Turma_Disciplina (turma_id, disciplina_id) VALUES (?, ?)",
                [this.id_turma, disciplinaId]
            );
        }

        return true;
    } catch (error) {
        console.error("Erro ao gravar disciplinas na turma:", error);
        return false;
    }
}


    async listarAssociacoes() {
        const db = new Database();
        const sql = `
            SELECT 
                td.ID_turma_disciplina,
                t.Nome AS nome_turma,
                d.Nome AS nome_disciplina
            FROM Turma_Disciplina td
            INNER JOIN Turma t ON td.Turma_ID = t.ID_turma
            INNER JOIN Disciplina d ON td.Disciplina_ID = d.ID_disciplina
            ORDER BY t.Nome, d.Nome
        `;

        try {
            const rows = await db.ExecutaComando(sql);
            return rows.map(row => ({
                id: row.ID_turma_disciplina,
                turma: row.nome_turma,
                disciplina: row.nome_disciplina
            }));
        } catch (error) {
            console.error("Erro ao listar associações Turma-Disciplina:", error);
            return [];
        }
    }

    async buscarHorarios(idTurma) {
        const sql = `
        SELECT 
        h.Dia_semana, 
        h.Hora_inicio, 
        h.Hora_fim,
        d.Nome AS disciplina_nome
        FROM Horario h
        INNER JOIN Disciplina d ON h.disciplina_ID = d.ID_disciplina
        WHERE h.turma_ID = ?
        ORDER BY h.Dia_semana, h.Hora_inicio
    `;

        const db = new Database();

        try {
            const resultados = await db.ExecutaComando(sql, [idTurma]);
            console.log('BuscarHorarios resultados:', resultados);
            return resultados;
        } catch (error) {
            console.error('Erro ao buscar horários da turma:', error);
            return [];
        }
    }

    async listarMatriculasPorTurma(idTurma) {
        const sql = `
        SELECT 
        a.nome AS nome_aluno,
        s.nome AS nome_serie,
        sl.nome AS nome_sala,
        al.ano AS ano_letivo,
        m.Data_matricula
        FROM Matricula m
        INNER JOIN Aluno a ON m.Aluno_ID = a.ID_aluno
        INNER JOIN Serie s ON m.Serie_ID = s.ID_serie
        INNER JOIN Sala sl ON m.Sala_ID = sl.ID_sala
        INNER JOIN AnoLetivo al ON m.AnoLetivo_ID = al.ID_anoletivo
        WHERE m.Turma_ID = ?
        ORDER BY a.nome
    `;
        const db = new Database();
        try {
            const resultados = await db.ExecutaComando(sql, [idTurma]);
            return resultados;
        } catch (error) {
            console.error('Erro ao listar matrículas da turma:', error);
            return [];
        }
    }

    async listarDisciplinasPorTurma(idTurma) {
        const sql = `
        SELECT 
        d.Nome AS nome_disciplina,
        d.Carga_Horaria,
        d.Descricao
        FROM Turma_Disciplina td
        INNER JOIN Disciplina d ON td.Disciplina_ID = d.ID_disciplina
        WHERE td.Turma_ID = ?
        ORDER BY d.Nome
    `;
        const db = new Database();
        try {
            const resultados = await db.ExecutaComando(sql, [idTurma]);
            return resultados;
        } catch (error) {
            console.error('Erro ao listar disciplinas da turma:', error);
            return [];
        }
    }

    async listarPorDisciplina(id_disciplina) {
        const db = new Database();
        const sql = `
            SELECT DISTINCT t.ID_turma, t.Nome
            FROM Turma t
            INNER JOIN Turma_Disciplina td ON t.ID_turma = td.Turma_ID
            WHERE td.Disciplina_ID = ?
        `;
        return await db.ExecutaComando(sql, [id_disciplina]);
    }

    async listarAlunosPorDisciplina(id_disciplina, id_turma) {
        const db = new Database();

        const sql = `
            SELECT DISTINCT a.ID_aluno, a.Nome
            FROM Aluno a
            INNER JOIN Matricula m ON a.ID_aluno = m.Aluno_ID
            INNER JOIN Turma t ON m.Turma_ID = t.ID_turma
            INNER JOIN Turma_Disciplina td ON td.Turma_ID = t.ID_turma
            WHERE td.Disciplina_ID = ?
            ${id_turma ? "AND t.ID_turma = ?" : ""}
        `;

        const params = id_turma ? [id_disciplina, id_turma] : [id_disciplina];
        return await db.ExecutaComando(sql, params);
    }

    async temRelacoes(id) {
        const db = new Database();
        const consultas = [
            { tabela: 'Atividade', coluna: 'ID_turma' },
            { tabela: 'Horario', coluna: 'Turma_ID' },
            { tabela: 'Matricula', coluna: 'Turma_ID' },
            { tabela: 'Turma_Disciplina', coluna: 'Turma_ID' }
        ];

        for (const { tabela, coluna } of consultas) {
            const sql = `SELECT COUNT(*) AS count FROM ${tabela} WHERE ${coluna} = ?`;
            const rows = await db.ExecutaComando(sql, [id]);
            if (rows[0].count > 0) return true;
        }

        return false;
    }

    async excluir(id) {
        const temRelacoes = await this.temRelacoes(id);
        if (temRelacoes) {
            throw new Error('Turma possui registros relacionados e não pode ser excluída.');
        }
        const db = new Database();
        const sql = "DELETE FROM Turma WHERE ID_turma = ?";
        return await db.ExecutaComandoNonQuery(sql, [id]);
    }
}

module.exports = TurmaModel;
