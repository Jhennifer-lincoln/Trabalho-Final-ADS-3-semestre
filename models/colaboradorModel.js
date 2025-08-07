const Database = require("../utils/database");

class ColaboradorModel {
    #id_colaborador;
    #nome;
    #cpf;
    #email;
    #senha;
    #telefone;
    #endereco;
    #cidade;
    #data_nascimento;
    #ativo;

    get id_colaborador() { return this.#id_colaborador; }
    set id_colaborador(value) { this.#id_colaborador = value; }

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

    constructor(id_colaborador, nome, cpf, email, senha, telefone, endereco, cidade, data_nascimento, ativo) {
        this.#id_colaborador = id_colaborador;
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
        const sql = "SELECT * FROM Colaborador WHERE ID_colaborador = ?";
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql, [id]);

        let lista = [];
        for (let i = 0; i < rows.length; i++) {
            let colaborador = new ColaboradorModel();
            colaborador.id_colaborador = rows[i]["ID_colaborador"];
            colaborador.nome = rows[i]["Nome"];
            colaborador.cpf = rows[i]["CPF"];
            colaborador.email = rows[i]["email"];
            colaborador.senha = rows[i]["senha"];
            colaborador.telefone = rows[i]["telefone"];
            colaborador.endereco = rows[i]["endereco"];
            colaborador.cidade = rows[i]["cidade"];
            colaborador.data_nascimento = rows[i]["data_nascimento"];
            colaborador.ativo = rows[i]["ativo"];

            lista.push(colaborador);

        }
        return lista;
    }

    async validar(email, senha) {
        const sql = `SELECT * FROM Colaborador WHERE email = ? AND senha = ? AND ativo = 1`;
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql, [email, senha]);

        if (rows.length > 0) {
            return {
                id: rows[0]["ID_colaborador"],
                nome: rows[0]["Nome"],
                email: rows[0]["Email"]
            };
        }
        return null;
    }

    async gravar() {
        const sql = `INSERT INTO Colaborador (Nome, CPF, Email, Senha, Telefone, Endereco, Cidade, Data_nascimento, Ativo) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
        const banco = new Database();
        return await banco.ExecutaComandoNonQuery(sql, [
            this.#nome, this.#cpf, this.#email, this.#senha,
            this.#telefone, this.#endereco, this.#cidade,
            this.#data_nascimento, this.#ativo
        ]);
    }

    async listar() {
        const sql = "SELECT * FROM Colaborador";
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql);

        let lista = [];
        for (let i = 0; i < rows.length; i++) {
            lista.push(new ColaboradorModel(
                rows[i]["ID_colaborador"],
                rows[i]["Nome"],
                rows[i]["CPF"],
                rows[i]["Email"],
                rows[i]["Senha"],
                rows[i]["Telefone"],
                rows[i]["Endereco"],
                rows[i]["Cidade"],
                rows[i]["Data_nascimento"],
                rows[i]["Ativo"]
            ));
        }
        return lista;
    }
}

module.exports = ColaboradorModel;
