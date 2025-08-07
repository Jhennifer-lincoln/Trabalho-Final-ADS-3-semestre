const Database = require("../utils/database");

class SerieModel {
    // Propriedades privadas
    #id_serie;
    #nome;
    #descricao;
    #anoLetivo_id;

    // Getters e setters
    get id_serie() { return this.#id_serie; }
    set id_serie(value) { this.#id_serie = value; }

    get nome() { return this.#nome; }
    set nome(value) { this.#nome = value; }

    get descricao() { return this.#descricao; }
    set descricao(value) { this.#descricao = value; }

    get anoLetivo_id() { return this.#anoLetivo_id; }
    set anoLetivo_id(value) { this.#anoLetivo_id = value; }

    // Construtor: Corrigido para atribuir valores corretamente
    constructor(id_serie, nome, descricao, anoLetivo_id) {
        this.#id_serie = id_serie || null;
        this.#nome = nome || null;
        this.#descricao = descricao || null;
        this.#anoLetivo_id = anoLetivo_id || null;
    }

    // Método obter: Busca uma série específica pelo ID
    async obter(id) {
        const sql = "SELECT * FROM Serie WHERE ID_serie = ?";
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql, [id]);

        if (rows.length > 0) {
            const serie = new SerieModel(
                rows[0]["ID_serie"],
                rows[0]["Nome"],
                rows[0]["Descricao"],
                rows[0]["AnoLetivo_ID"]
            );
            return serie; // Retorna instância única da série encontrada
        } else {
            return null; // Retorna nulo se nenhuma série for encontrada
        }
    }
    async listarRelatorio() {
    const sql = `
      SELECT 
        s.ID_Serie,
        s.Nome AS nome_serie,
        s.Descricao,
        a.Ano,
        COUNT(DISTINCT t.ID_Turma) AS total_turmas,
        COUNT(DISTINCT m.ID_Matricula) AS total_alunos
      FROM Serie s
      LEFT JOIN AnoLetivo a ON s.AnoLetivo_ID = a.ID_AnoLetivo
      LEFT JOIN Turma t ON t.Serie_ID = s.ID_Serie
      LEFT JOIN Matricula m ON m.Turma_ID = t.ID_Turma
      GROUP BY s.ID_Serie, s.Nome, s.Descricao, a.Ano
      ORDER BY a.Ano DESC, s.Nome
    `;
    const banco = new Database();
    const rows = await banco.ExecutaComando(sql);
    return rows;
  }

    async gravar() {
        const sql = `INSERT INTO Serie (Nome, Descricao, AnoLetivo_ID) VALUES (?, ?, ?)`;
        const banco = new Database();
        return await banco.ExecutaComandoNonQuery(sql, [this.#nome, this.#descricao, this.#anoLetivo_id]);
    }

    async listar() {
        const sql = `
            SELECT 
                Serie.ID_serie,
                Serie.Nome,
                Serie.Descricao,
                Serie.AnoLetivo_ID,
                AnoLetivo.ano AS anoLetivo
            FROM Serie
            INNER JOIN AnoLetivo ON Serie.AnoLetivo_ID = AnoLetivo.ID_anoLetivo
        `;
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql);
    
        let lista = [];
        for (let i = 0; i < rows.length; i++) {
            const serie = {
                id: rows[i]["ID_serie"],
                nome: rows[i]["Nome"],
                descricao: rows[i]["Descricao"],
                anoletivo_id: rows[i]["AnoLetivo_ID"],
                ano: rows[i]["anoLetivo"] 
            };
            lista.push(serie);
        }
        return lista;
    }

    async temRelacoes(id) {
        const banco = new Database();
    
        const sqlGrade = "SELECT COUNT(*) AS total FROM Grade_Curricular WHERE Serie_ID = ?";
        const sqlMatricula = "SELECT COUNT(*) AS total FROM Matricula WHERE Serie_ID = ?";
        const sqlTurma = "SELECT COUNT(*) AS total FROM Turma WHERE Serie_ID = ?";
    
        const grade = await banco.ExecutaComando(sqlGrade, [id]);
        const matricula = await banco.ExecutaComando(sqlMatricula, [id]);
        const turma = await banco.ExecutaComando(sqlTurma, [id]);
    
        return (grade[0].total > 0 || matricula[0].total > 0 || turma[0].total > 0);
    }

    

    async excluir(id) {
        const banco = new Database();
        const sql = "DELETE FROM Serie WHERE ID_serie = ?";
        return await banco.ExecutaComandoNonQuery(sql, [id]);
    }

    async getGradeCurricular(serieId) {
        const banco = new Database();
        const sql = 'SELECT * FROM Grade_Curricular WHERE Serie_ID = ?';
        return await banco.ExecutaComando(sql, [serieId]);
    }

    async getMatriculas(serieId) {
        const banco = new Database();
        const sql = `
            SELECT 
                a.Nome AS NomeAluno,
                s.Nome AS NomeSerie,
                t.Nome AS NomeTurma,
                sal.Nome AS NomeSala,
                al.Ano AS NomeAnoLetivo
            FROM Matricula m
            INNER JOIN Aluno a ON m.Aluno_ID = a.ID_aluno
            INNER JOIN Serie s ON m.Serie_ID = s.ID_serie
            INNER JOIN Turma t ON m.Turma_ID = t.ID_turma
            INNER JOIN Sala sal ON m.Sala_ID = sal.ID_sala
            INNER JOIN AnoLetivo al ON m.AnoLetivo_ID = al.ID_anoletivo
            WHERE m.Serie_ID = ?

        `;
        return await banco.ExecutaComando(sql, [serieId]);
    }


    async getTurmas(serieId) {
        const banco = new Database();
        const sql = `
            SELECT 
                t.Nome AS NomeTurma,
                s.Nome AS NomeSerie,
                sal.Nome AS NomeSala
            FROM Turma t
            INNER JOIN Serie s ON t.Serie_ID = s.ID_serie
            INNER JOIN Sala sal ON t.Sala_ID = sal.ID_sala
            WHERE t.Serie_ID = ?
        `;
        return await banco.ExecutaComando(sql, [serieId]);
    }



    async buscarPorNomeEAno(nome, anoLetivo_id) {
        const sql = "SELECT * FROM Serie WHERE LOWER(Nome) = LOWER(?) AND AnoLetivo_ID = ?";
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql, [nome.trim().toLowerCase(), anoLetivo_id]);
        return rows.length > 0 ? rows[0] : null;
    }
}

module.exports = SerieModel;