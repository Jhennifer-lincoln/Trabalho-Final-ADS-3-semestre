const Database = require("../utils/database");

class ResponsavelModel {
    #id_responsavel;
    #nome;
    #cpf;
    #email;
    #senha;
    #telefone;
    #endereco;
    #cidade;
    #data_nascimento;
    #ativo;

    get id_responsavel() { return this.#id_responsavel; }
    set id_responsavel(value) { this.#id_responsavel = value; }

    get nome() { return this.#nome; }
    set nome(value) { this.#nome = value; }

    get cpf() { return this.#cpf; }
    set cpf(value) { this.#cpf = value; }

    get email() { return this.#email; }
    set email(value) { this.#email = value; }

    get senha() { return this.#senha; }
    set senha(value) { this.#senha = value; }

    get telefone() { return this.#telefone; }
    set telefone(value) { this.#telefone = value; }

    get endereco() { return this.#endereco; }
    set endereco(value) { this.#endereco = value; }

    get cidade() { return this.#cidade; }
    set cidade(value) { this.#cidade = value; }

    get data_nascimento() { return this.#data_nascimento; }
    set data_nascimento(value) { this.#data_nascimento = value; }

    get ativo() { return this.#ativo; }
    set ativo(value) { this.#ativo = value; }

    constructor(id_responsavel, nome, cpf, email, senha, telefone, endereco, cidade, data_nascimento, ativo) {
        this.#id_responsavel = id_responsavel;
        this.#nome = nome;
        this.#cpf = cpf;
        this.#email = email;
        this.#senha = senha;
        this.#telefone = telefone;
        this.#endereco = endereco;
        this.#cidade = cidade;
        this.#data_nascimento = data_nascimento;
        this.#ativo = ativo;
    }

    async obter(id) {
        const sql = "SELECT * FROM Responsavel WHERE id_responsavel = ?";
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql, [id]);

        let lista = [];
        for (let i = 0; i < rows.length; i++) {
            lista.push(new ResponsavelModel(
                rows[i]["id_responsavel"],
                rows[i]["nome"],
                rows[i]["cpf"],
                rows[i]["email"],
                rows[i]["senha"],
                rows[i]["telefone"],
                rows[i]["endereco"],
                rows[i]["cidade"],
                rows[i]["data_nascimento"],
                rows[i]["ativo"]
            ));
        }
        return lista;
    }

    async validar(email, senha) {
        const sql = `SELECT * FROM Responsavel WHERE email = ? AND senha = ? AND ativo = 1`;
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql, [email, senha]);

        if (rows.length > 0) {
            return {
                id: rows[0]["id_responsavel"],
                nome: rows[0]["nome"],
                email: rows[0]["email"]
            };
        }
        return null;
    }

    async gravar() {
        const sql = `INSERT INTO Responsavel (nome, cpf, email, senha, telefone, endereco, cidade, data_nascimento, ativo) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
        const banco = new Database();
        return await banco.ExecutaComandoNonQuery(sql, [
            this.#nome, 
            this.#cpf, 
            this.#email, 
            this.#senha, 
            this.#telefone, 
            this.#endereco, 
            this.#cidade, 
            this.#data_nascimento, 
            this.#ativo
        ]);
    }

    async listar() {
        const sql = "SELECT * FROM Responsavel";
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql);

        let lista = [];
        for (let i = 0; i < rows.length; i++) {
            lista.push(new ResponsavelModel(
                rows[i]["id_responsavel"],
                rows[i]["nome"],
                rows[i]["cpf"],
                rows[i]["email"],
                rows[i]["senha"],
                rows[i]["telefone"],
                rows[i]["endereco"],
                rows[i]["cidade"],
                rows[i]["data_nascimento"],
                rows[i]["ativo"]
            ));
        }
        return lista;
    }
}

module.exports = ResponsavelModel;
