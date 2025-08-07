const Database = require("../utils/database");

class SalaModel {
    #id_sala;
    #nome;
    #capacidade;
    #localizacao;

    get id_sala() { return this.#id_sala; }
    set id_sala(value) { this.#id_sala = value; }

    get nome() { return this.#nome; }
    set nome(value) { this.#nome = value; }

    get capacidade() { return this.#capacidade; }
    set capacidade(value) { this.#capacidade = value; }

    get localizacao() { return this.#localizacao; }
    set localizacao(value) { this.#localizacao = value; }

    constructor(id_sala, nome, capacidade, localizacao) {
        this.#id_sala = id_sala;
        this.#nome = nome;
        this.#capacidade = capacidade;
        this.#localizacao = localizacao;
    }

    async obter(id) {
        const sql = "SELECT * FROM Sala WHERE ID_sala = ?";
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql, [id]);

        let lista = [];
        for (let i = 0; i < rows.length; i++) {
            lista.push(new SalaModel(
                rows[i]["ID_sala"],
                rows[i]["Nome"],
                rows[i]["Capacidade"],
                rows[i]["Localizacao"]
            ));
        }
        return lista;
    }

    async gravar() {
        const sql = `INSERT INTO Sala (ID_sala, Nome, Capacidade, Localizacao) 
                     VALUES (?, ?, ?, ?)`;
        const banco = new Database();
        return await banco.ExecutaComandoNonQuery(sql, [
            this.#id_sala, this.#nome, this.#capacidade, this.#localizacao
        ]);
    }

    async listar() {
        const sql = "SELECT * FROM Sala";
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql);

        let lista = [];
        for (let i = 0; i < rows.length; i++) {
            lista.push(new SalaModel(
                rows[i]["ID_sala"],
                rows[i]["Nome"],
                rows[i]["Capacidade"],
                rows[i]["Localizacao"]
            ));
        }
        return lista;
    }

}

module.exports = SalaModel;
