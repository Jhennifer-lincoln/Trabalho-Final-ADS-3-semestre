const Database = require("../utils/database");
class EmprestimoModel {
    #id_emprestimo;
    #material_id;
    #quantidade;
    #data_emprestimo;
    #solicitado_por_id;
    #autorizado_por_id;

    get id_emprestimo() { return this.#id_emprestimo; }
    set id_emprestimo(value) { this.#id_emprestimo = value; }

    get material_id() { return this.#material_id; }
    set material_id(value) { this.#material_id = value; }

    get quantidade() { return this.#quantidade; }
    set quantidade(value) { this.#quantidade = value; }

    get data_emprestimo() { return this.#data_emprestimo; }
    set data_emprestimo(value) { this.#data_emprestimo = value; }

    get solicitado_por_id() { return this.#solicitado_por_id; }
    set solicitado_por_id(value) { this.#solicitado_por_id = value; }

    get autorizado_por_id() { return this.#autorizado_por_id; }
    set autorizado_por_id(value) { this.#autorizado_por_id = value; }

    constructor(id_emprestimo, material_id, quantidade, data_emprestimo, solicitado_por_id, autorizado_por_id) {
        this.#id_emprestimo = id_emprestimo;
        this.#material_id = material_id;
        this.#quantidade = quantidade;
        this.#data_emprestimo = data_emprestimo;
        this.#solicitado_por_id = solicitado_por_id;
        this.#autorizado_por_id = autorizado_por_id;
    }

   async gravar() {
    const sql = `
        INSERT INTO Emprestimos (Material_ID, Quantidade, Data_emprestimo, solicitado_por_id, autorizado_por_id)
        VALUES (?, ?, NOW(), ?, ?)
    `;
    const banco = new Database();
    return await banco.ExecutaComandoNonQuery(sql, [
        this.#material_id,
        this.#quantidade,
        this.#solicitado_por_id,
        this.#autorizado_por_id
    ]);
}

    async listar() {
        const sql = `SELECT * FROM Emprestimos`;
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql);

        let lista = [];
        for (let i = 0; i < rows.length; i++) {
            lista.push(new EmprestimoModel(
                rows[i]["ID_emprestimo"],
                rows[i]["ID_material"],
                rows[i]["Quantidade"],
                rows[i]["Data_emprestimo"],
                rows[i]["solicitado_por_id"],
                rows[i]["autorizado_por_id"]
            ));
        }
        return lista;
    }
}
module.exports = EmprestimoModel;