const Database = require("../utils/database");

class EntregaModel {
    // Método para registrar uma entrega
    async registrarEntrega(entrega) {
        const db = new Database();

        const sqlVerifica = `
            SELECT * FROM Entrega
            WHERE ID_atividade = ? AND ID_aluno = ?
        `;
        const entregas = await db.ExecutaComando(sqlVerifica, [entrega.ID_atividade, entrega.ID_aluno]);

        if (entregas.length > 0) {
            const sqlAtualiza = `
                UPDATE Entrega
                SET Caminho_arquivo = ?, Data_entrega = ?
                WHERE ID_atividade = ? AND ID_aluno = ?
            `;
            const paramsAtualiza = [
                entrega.Caminho_arquivo,
                entrega.Data_entrega,
                entrega.ID_atividade,
                entrega.ID_aluno
            ];
            await db.ExecutaComandoNonQuery(sqlAtualiza, paramsAtualiza);
        } else {
            const sqlInsere = `
                INSERT INTO Entrega (ID_atividade, ID_aluno, Caminho_arquivo, Data_entrega)
                VALUES (?, ?, ?, ?)
            `;
            const paramsInsere = [
                entrega.ID_atividade,
                entrega.ID_aluno,
                entrega.Caminho_arquivo,
                entrega.Data_entrega
            ];
            await db.ExecutaComandoNonQuery(sqlInsere, paramsInsere);
        }
    }

    // ✅ Método para registrar avaliação (nota e comentário apenas)
    async registrarAvaliacao(idEntrega, nota, comentario) {
        const db = new Database();

        const sql = `
            UPDATE Entrega
            SET Nota = ?, Comentario = ?
            WHERE ID_entrega = ?
        `;
        return await db.ExecutaComandoNonQuery(sql, [nota, comentario, idEntrega]);
    }

    async buscarEntregaPorAlunoEAtividade(idAluno, idAtividade) {
        const db = new Database();
        const sql = `
            SELECT * FROM Entrega
            WHERE ID_aluno = ? AND ID_atividade = ?
        `;
        const resultado = await db.ExecutaComando(sql, [idAluno, idAtividade]);
        return resultado.length > 0 ? resultado[0] : null;
    }

    async listarEntregasPorAtividade(idAtividade) {
        const db = new Database();
        const sql = `
            SELECT 
                e.ID_entrega,
                e.Data_entrega,
                e.Caminho_arquivo,
                e.Nota,
                e.Comentario,
                a.Nome AS NomeAluno
            FROM Entrega e
            INNER JOIN Aluno a ON e.ID_aluno = a.ID_aluno
            WHERE e.ID_atividade = ?
            ORDER BY e.Data_entrega DESC
        `;
        return await db.ExecutaComando(sql, [idAtividade]);
    }

    async listarEntregasComAvaliacaoPorAtividade(idAtividade) {
        const db = new Database();
        const sql = `
            SELECT 
                e.ID_entrega,
                e.Data_entrega,
                e.Caminho_arquivo,
                e.Nota,
                e.Comentario,
                a.Nome AS NomeAluno
            FROM Entrega e
            INNER JOIN Aluno a ON e.ID_aluno = a.ID_aluno
            WHERE e.ID_atividade = ?
            ORDER BY e.Data_entrega DESC
        `;
        return await db.ExecutaComando(sql, [idAtividade]);
    }

    async listarAtividadesAvaliadasPorAluno(id_aluno, id_disciplina = null) {
        let sql = `
            SELECT 
                a.ID_atividade,
                a.Titulo,
                d.Nome AS disciplina,
                e.Nota,
                e.Data_entrega AS Data_avaliacao
            FROM Entrega e
            INNER JOIN Atividade a ON e.ID_atividade = a.ID_atividade
            INNER JOIN Disciplina d ON a.ID_disciplina = d.ID_disciplina
            WHERE e.ID_aluno = ?
              AND e.Nota IS NOT NULL
        `;

        const params = [id_aluno];

        if (id_disciplina) {
            sql += ` AND d.ID_disciplina = ?`;
            params.push(id_disciplina);
        }

        sql += ` ORDER BY e.Data_entrega DESC`;

        const db = new Database();
        return await db.ExecutaComando(sql, params);
    }

    async listarEntregasPorDisciplina(id_disciplina) {
        const db = new Database();
    
        const sql = `
            SELECT 
                e.ID_entrega,
                e.ID_aluno,
                e.ID_atividade,
                e.Nota,
                e.Data_entrega,
                e.Caminho_arquivo,
                e.Comentario
            FROM Entrega e
            INNER JOIN Atividade a ON e.ID_atividade = a.ID_atividade
            WHERE a.ID_disciplina = ?
        `;
    
        try {
            const rows = await db.ExecutaComando(sql, [id_disciplina]);
            return rows;
        } catch (error) {
            console.error("Erro ao listar entregas por disciplina:", error);
            return [];
        }
    }
    
    

    async inserirOuAtualizarNota(id_aluno, id_atividade, nota) {
        const db = new Database();

        const sqlVerifica = `
            SELECT ID_entrega FROM Entrega
            WHERE ID_aluno = ? AND ID_atividade = ?
        `;
        const resultado = await db.ExecutaComando(sqlVerifica, [id_aluno, id_atividade]);

        if (resultado.length > 0) {
            const sqlAtualiza = `
                UPDATE Entrega
                SET Nota = ?
                WHERE ID_aluno = ? AND ID_atividade = ?
            `;
            return await db.ExecutaComandoNonQuery(sqlAtualiza, [nota, id_aluno, id_atividade]);
        } else {
            const sqlInsere = `
                INSERT INTO Entrega (ID_aluno, ID_atividade, Nota)
                VALUES (?, ?, ?)
            `;
            return await db.ExecutaComandoNonQuery(sqlInsere, [id_aluno, id_atividade, nota]);
        }
    }
}

module.exports = EntregaModel;
