const Database = require("../utils/database");

class NotaModel {
    #id_aluno;
    #id_disciplina;
    #nota;
    #data_avaliacao;

    constructor(id_aluno, id_disciplina, nota, data_avaliacao) {
        this.#id_aluno = id_aluno;
        this.#id_disciplina = id_disciplina;
        this.#nota = nota;
        this.#data_avaliacao = data_avaliacao;
    }


    get id_aluno() { return this.#id_aluno; }
    set id_aluno(value) { this.#id_aluno = value; }

    get id_disciplina() { return this.#id_disciplina; }
    set id_disciplina(value) { this.#id_disciplina = value; }

    get nota() { return this.#nota; }
    set nota(value) { this.#nota = value; }

    get data_avaliacao() { return this.#data_avaliacao; }
    set data_avaliacao(value) { this.#data_avaliacao = value; }

    
    async existeNota() {
        const sql = `
            SELECT COUNT(*) AS total 
            FROM Nota 
            WHERE Aluno_ID = ? AND Disciplina_ID = ?
        `;
        const banco = new Database();
        const resultado = await banco.ExecutaComando(sql, [this.#id_aluno, this.#id_disciplina]);
        return resultado[0].total > 0;
    }

    async inserirOuAtualizarNota() {
        const banco = new Database();
        const existe = await this.existeNota();

        if (existe) {
            const sqlUpdate = `
                UPDATE Nota
                SET Valor = ?, Data_avaliacao = ?
                WHERE Aluno_ID = ? AND Disciplina_ID = ?
            `;
            return await banco.ExecutaComandoNonQuery(sqlUpdate, [
                this.#nota, this.#data_avaliacao, this.#id_aluno, this.#id_disciplina
            ]);
        } else {
            const sqlInsert = `
                INSERT INTO Nota (Aluno_ID, Disciplina_ID, Valor, Data_avaliacao) 
                VALUES (?, ?, ?, ?)
            `;
            return await banco.ExecutaComandoNonQuery(sqlInsert, [
                this.#id_aluno, this.#id_disciplina, this.#nota, this.#data_avaliacao
            ]);
        }
    }

    async listarNotasPorAluno(idAluno) {
        const sql = `
            SELECT 
                n.ID_nota, 
                n.Valor AS nota, 
                d.Nome AS nomeDisciplina
            FROM Nota n
            INNER JOIN Disciplina d ON n.Disciplina_ID = d.ID_disciplina
            WHERE n.Aluno_ID = ?
            ORDER BY d.Nome
        `;

        const banco = new Database();
        const rows = await banco.ExecutaComando(sql, [idAluno]);

        let lista = [];
        for (let i = 0; i < rows.length; i++) {
            lista.push({
                idNota: rows[i]["ID_nota"],
                nomeDisciplina: rows[i]["nomeDisciplina"],
                nota: rows[i]["nota"]
            });
        }
        return lista;
    }

    async listarTodasNotas() {
        const sql = `
            SELECT 
                n.ID_nota,
                a.Nome AS nomeAluno,
                d.Nome AS nomeDisciplina,
                n.Valor AS nota
            FROM Nota n
            INNER JOIN Aluno a ON n.Aluno_ID = a.ID_aluno
            INNER JOIN Disciplina d ON n.Disciplina_ID = d.ID_disciplina
            ORDER BY a.Nome, d.Nome
        `;

        const banco = new Database();
        const rows = await banco.ExecutaComando(sql);

        let lista = [];
        for (let i = 0; i < rows.length; i++) {
            lista.push({
                idNota: rows[i]["ID_nota"],
                nomeAluno: rows[i]["nomeAluno"],
                nomeDisciplina: rows[i]["nomeDisciplina"],
                nota: rows[i]["nota"]
            });
        }
        return lista;
    }
    async listarNotasPorAlunoEDisciplina(idAluno, idDisciplina) {
    const sql = `
        SELECT 
            n.ID_nota, 
            n.Valor AS nota, 
            n.Data_avaliacao,
            d.Nome AS nomeDisciplina
        FROM Nota n
        INNER JOIN Disciplina d ON n.Disciplina_ID = d.ID_disciplina
        WHERE n.Aluno_ID = ? AND n.Disciplina_ID = ?
    `;

    const banco = new Database();
    const rows = await banco.ExecutaComando(sql, [idAluno, idDisciplina]);

    let lista = [];
    for (let i = 0; i < rows.length; i++) {
        lista.push({
            idNota: rows[i]["ID_nota"],
            nomeDisciplina: rows[i]["nomeDisciplina"],
            nota: rows[i]["nota"],
            Data_avaliacao: rows[i]["Data_avaliacao"]
        });
    }
    return lista;
}
async listarNotasAtividadesPorAlunoEDisciplina(idAluno, idDisciplina) {
    const sql = `
        SELECT 
            a.Titulo AS nomeAtividade,
            e.Nota AS notaAtividade,
            e.Data_entrega
        FROM Entrega e
        INNER JOIN Atividade a ON e.ID_atividade = a.ID_atividade
        WHERE e.ID_aluno = ? AND a.ID_disciplina = ?
        ORDER BY a.Titulo
    `;

    const banco = new Database();
    const rows = await banco.ExecutaComando(sql, [idAluno, idDisciplina]);

    return rows.map(r => ({
        nomeAtividade: r.nomeAtividade,
        notaAtividade: r.notaAtividade,
        dataEntrega: r.Data_entrega
    }));
}


}

module.exports = NotaModel;
