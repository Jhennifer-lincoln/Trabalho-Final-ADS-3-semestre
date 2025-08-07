const Database = require("../utils/database");

class AnoLetivoModel {
    #id_anoLetivo;
    #ano;
    #diasLetivo;

    get id_anoLetivo() { return this.#id_anoLetivo; }
    set id_anoLetivo(value) { this.#id_anoLetivo = value; }

    get ano() { return this.#ano; }
    set ano(value) { this.#ano = value; }

    get diasLetivo() { return this.#diasLetivo; }
    set diasLetivo(value) { this.#diasLetivo = value; }

    constructor(id_anoLetivo, ano, diasLetivo) {
        this.#id_anoLetivo = id_anoLetivo;
        this.#ano = ano;
        this.#diasLetivo = diasLetivo;
    }

    async gravar() {

            const sql = "INSERT INTO AnoLetivo (ID_anoLetivo, Ano, DiasLetivo) VALUES (?, ?, ?)";
            const banco = new Database();
            return await banco.ExecutaComandoNonQuery(sql, [this.#id_anoLetivo, this.#ano, this.#diasLetivo]);
           
    }

    async listar() {
        let sql = "SELECT * FROM AnoLetivo";
        let banco = new Database();
        let rows = await banco.ExecutaComando(sql);

        let lista = [];
        for (let i = 0; i < rows.length; i++) {
            lista.push(new AnoLetivoModel(
                rows[i]["ID_anoLetivo"],
                rows[i]["Ano"],
                rows[i]["DiasLetivo"]
            ));
        }
        return lista;
    }

    async verificarAnoLetivoEmUso(idAnoLetivo) {
        const banco = new Database();
    
        const sqlMatriculas = "SELECT COUNT(*) AS total FROM Matricula WHERE AnoLetivo_ID = ?";
        const sqlSeries = "SELECT COUNT(*) AS total FROM Serie WHERE AnoLetivo_ID = ?";
    
        const resultMatriculas = await banco.ExecutaComando(sqlMatriculas, [idAnoLetivo]);
        const resultSeries = await banco.ExecutaComando(sqlSeries, [idAnoLetivo]);
    
        const totalMatriculas = resultMatriculas[0]?.total || 0;
        const totalSeries = resultSeries[0]?.total || 0;
    
        return (totalMatriculas + totalSeries) > 0;
    }

    async excluir(id) {
        try {
            const sql = "DELETE FROM AnoLetivo WHERE ID_anoLetivo = ?";
            const banco = new Database();
            const result = await banco.ExecutaComandoNonQuery(sql, [id]);
            return result > 0;
        } catch (error) {
            console.error("Erro ao excluir ano letivo:", error);
            return false;
        }
    }

    async listarAtividadesPorDisciplina(idDisciplina) {
        const db = new Database();
        const sql = `
            SELECT a.ID_atividade, a.Titulo, a.Descricao, a.Data_entrega, 
                   t.Nome AS Turma
            FROM Atividade a
            JOIN Turma t ON a.ID_turma = t.ID_turma
            WHERE a.ID_disciplina = ?
            ORDER BY a.Data_entrega DESC
        `;
        const params = [idDisciplina];
        const atividades = await db.ExecutaComando(sql, params);
        return atividades;
    }
}

module.exports = AnoLetivoModel;