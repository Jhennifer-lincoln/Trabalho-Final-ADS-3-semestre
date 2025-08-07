const Database = require("../utils/database");

class ProfessorModel {
    #id_professor;
    #nome;
    #cpf;
    #email;
    #senha;
    #telefone;
    #endereco;
    #cidade;
    #data_nascimento;
    #ativo;

    get id_professor() { return this.#id_professor; }
    set id_professor(value) { this.#id_professor = value; }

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

    constructor(id_professor, nome, cpf, email, senha, telefone, endereco, cidade, data_nascimento, ativo) {
        this.#id_professor = id_professor;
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
        const sql = "SELECT * FROM Professor WHERE ID_professor = ?";
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql, [id]);

        let lista = [];
        for (let i = 0; i < rows.length; i++) {
            lista.push(new ProfessorModel(
                rows[i]["ID_professor"],
                rows[i]["Nome"],
                rows[i]["CPF"],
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
    async listarRelatorioProfessores() {
    const sql = `
        SELECT 
            P.ID_professor,
            P.Nome AS nome_professor,
            P.CPF,
            P.Email,
            D.Nome AS nome_disciplina,
            T.Nome AS nome_turma
        FROM Professor P
        LEFT JOIN Professor_Disciplina PD ON PD.ID_professor = P.ID_professor
        LEFT JOIN Disciplina D ON D.ID_disciplina = PD.ID_disciplina
        LEFT JOIN Atividade A ON A.ID_professor = P.ID_professor AND A.ID_disciplina = D.ID_disciplina
        LEFT JOIN Turma T ON T.ID_turma = A.ID_turma
        GROUP BY P.ID_professor, D.ID_disciplina, T.ID_turma
        ORDER BY P.Nome, D.Nome, T.Nome
    `;
    const db = new Database();
    return await db.ExecutaComando(sql);
}


    async validar(email, senha) {
        const sql = `SELECT * FROM Professor WHERE email = ? AND senha = ? AND ativo = 1`;
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql, [email, senha]);

        if (rows.length > 0) {
            return {
                id: rows[0]["ID_professor"],
                nome: rows[0]["Nome"],
                email: rows[0]["email"]
            };
        }
        return null;
    }

    async gravar() {
        if (this.#id_professor) {
            // Atualizar
            const sql = `UPDATE Professor SET Nome = ?, CPF = ?, email = ?, senha = ?, telefone = ?, endereco = ?, cidade = ?, data_nascimento = ?, ativo = ? WHERE ID_professor = ?`;
            const banco = new Database();
            return await banco.ExecutaComandoNonQuery(sql, [
                this.#nome, this.#cpf, this.#email, this.#senha,
                this.#telefone, this.#endereco, this.#cidade,
                this.#data_nascimento, this.#ativo, this.#id_professor
            ]);
        } else {
            // Inserir novo
            const sql = `INSERT INTO Professor (Nome, CPF, email, senha, telefone, endereco, cidade, data_nascimento, ativo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
            const banco = new Database();
            const result = await banco.ExecutaComandoNonQuery(sql, [
                this.#nome, this.#cpf, this.#email, this.#senha,
                this.#telefone, this.#endereco, this.#cidade,
                this.#data_nascimento, this.#ativo
            ]);
            if (result && result.insertId) this.#id_professor = result.insertId;
            return result;
        }
    }

    async listar() {
        const sql = "SELECT * FROM Professor";
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql);

        let lista = [];
        for (let i = 0; i < rows.length; i++) {
            lista.push(new ProfessorModel(
                rows[i]["ID_professor"],
                rows[i]["Nome"],
                rows[i]["CPF"],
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

    async gravarDisciplinas(disciplinas) {
  const db = new Database();

  try {
    for (let id_disciplina of disciplinas) {
      // Verifica se já existe associação
      const verificaSQL = `
        SELECT 1 FROM Professor_Disciplina 
        WHERE ID_professor = ? AND ID_disciplina = ?
      `;
      const existe = await db.ExecutaComando(verificaSQL, [this.id_professor, id_disciplina]);

      if (existe.length === 0) {
        const insertSQL = `
          INSERT INTO Professor_Disciplina (ID_professor, ID_disciplina) 
          VALUES (?, ?)
        `;
        await db.ExecutaComandoNonQuery(insertSQL, [this.id_professor, id_disciplina]);
      }
    }

    return true;
  } catch (error) {
    console.error("Erro ao gravar disciplinas do professor:", error);
    return false;
  }
}

    
    async listarAssociacoes() {
        const db = new Database();
        const sql = `
            SELECT 
                pd.ID_professor,
                pd.ID_disciplina,
                p.Nome AS nome_professor,
                d.Nome AS nome_disciplina
            FROM Professor_Disciplina pd
            INNER JOIN Professor p ON pd.ID_professor = p.ID_professor
            INNER JOIN Disciplina d ON pd.ID_disciplina = d.ID_disciplina
            ORDER BY p.Nome, d.Nome
        `;
    
        try {
            const rows = await db.ExecutaComando(sql);
            return rows.map(row => ({
                professor_id: row.ID_professor,
                disciplina_id: row.ID_disciplina,
                professor: row.nome_professor,
                disciplina: row.nome_disciplina
            }));
        } catch (error) {
            console.error("Erro ao listar professor-disciplina:", error);
            return [];
        }
    }

    async listarDisciplinas() {
        const db = new Database();
        const sql = `
            SELECT 
                d.ID_disciplina,
                d.Nome AS nome
            FROM Professor_Disciplina pd
            INNER JOIN Disciplina d ON pd.ID_disciplina = d.ID_disciplina
            WHERE pd.ID_professor = ?
        `;
    
        try {
            const rows = await db.ExecutaComando(sql, [this.id_professor]);
            return rows.map(row => ({
                id_disciplina: row.ID_disciplina,
                nome: row.nome
            }));
        } catch (error) {
            console.error("Erro ao listar disciplinas do professor:", error);
            return [];
        }
    }
    
    async buscarPorCpf(cpf) {
        const sql = 'SELECT * FROM Professor WHERE CPF = ? LIMIT 1';
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql, [cpf]);
        return rows[0]; // retorna o objeto do professor ou undefined
    }

    async buscarPorEmail(email) {
        const sql = 'SELECT * FROM Professor WHERE email = ? LIMIT 1';
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql, [email]);
        return rows[0];
    }


    async excluir(id) {
        const sql = 'DELETE FROM Professor WHERE ID_professor = ?';
        const banco = new Database();
        const result = await banco.ExecutaComandoNonQuery(sql, [id]);
        return result && result.affectedRows > 0;
    }

    async temRelacoes(id) {
        const banco = new Database();

        const sqlAtividades = 'SELECT COUNT(*) AS total FROM Atividade WHERE ID_professor = ?';
        const resAtividades = await banco.ExecutaComando(sqlAtividades, [id]);
        if (resAtividades[0].total > 0) return true;

        const sqlForuns = 'SELECT COUNT(*) AS total FROM Forum WHERE Professor_ID = ?';
        const resForuns = await banco.ExecutaComando(sqlForuns, [id]);
        if (resForuns[0].total > 0) return true;

        const sqlAvisos = 'SELECT COUNT(*) AS total FROM Aviso WHERE Professor_ID = ?';
        const resAvisos = await banco.ExecutaComando(sqlAvisos, [id]);
        if (resAvisos[0].total > 0) return true;

        const sqlDisciplinas = 'SELECT COUNT(*) AS total FROM Professor_Disciplina WHERE ID_professor = ?';
        const resDisciplinas = await banco.ExecutaComando(sqlDisciplinas, [id]);
        if (resDisciplinas[0].total > 0) return true;

        return false;
    }

    async buscarAtividades(id_professor) {
        const sql = `
            SELECT 
                A.ID_atividade,
                A.Descricao,
                A.Data_entrega,
                D.Nome AS NomeDisciplina,
                T.Nome AS NomeTurma
            FROM Atividade A
            LEFT JOIN Disciplina D ON D.ID_disciplina = A.ID_disciplina
            LEFT JOIN Turma T ON T.ID_turma = A.ID_turma
            WHERE A.ID_professor = ?
            ORDER BY A.Data_entrega DESC
        `;
        const banco = new Database();
        return await banco.ExecutaComando(sql, [id_professor]);
    }

    async buscarDisciplinas(id_professor) {
        const sql = `
            SELECT d.*
            FROM Disciplina d
            INNER JOIN Professor_Disciplina pd ON d.ID_disciplina = pd.ID_disciplina
            WHERE pd.ID_professor = ?
            ORDER BY d.Nome
        `;
        const banco = new Database();
        return await banco.ExecutaComando(sql, [id_professor]);
    }

    async gravarDisciplinas(disciplinas) {
  const db = new Database();

  try {
    for (let id_disciplina of disciplinas) {
      // Verifica se já existe associação
      const verificaSQL = `
        SELECT 1 FROM Professor_Disciplina 
        WHERE ID_professor = ? AND ID_disciplina = ?
      `;
      const existe = await db.ExecutaComando(verificaSQL, [this.id_professor, id_disciplina]);

      if (existe.length === 0) {
        const insertSQL = `
          INSERT INTO Professor_Disciplina (ID_professor, ID_disciplina) 
          VALUES (?, ?)
        `;
        await db.ExecutaComandoNonQuery(insertSQL, [this.id_professor, id_disciplina]);
      }
    }

    return true;
  } catch (error) {
    console.error("Erro ao gravar disciplinas do professor:", error);
    return false;
  }
}

    async listarAssociacoes() {
        const db = new Database();
        const sql = `
            SELECT 
                pd.ID_professor,
                pd.ID_disciplina,
                p.Nome AS nome_professor,
                d.Nome AS nome_disciplina
            FROM Professor_Disciplina pd
            INNER JOIN Professor p ON pd.ID_professor = p.ID_professor
            INNER JOIN Disciplina d ON pd.ID_disciplina = d.ID_disciplina
            ORDER BY p.Nome, d.Nome
        `;

        try {
            const rows = await db.ExecutaComando(sql);
            return rows.map(row => ({
                professor_id: row.ID_professor,
                disciplina_id: row.ID_disciplina,
                professor: row.nome_professor,
                disciplina: row.nome_disciplina
            }));
        } catch (error) {
            console.error("Erro ao listar professor-disciplina:", error);
            return [];
        }
    }

    async listarDisciplinas(id_professor) {
    const db = new Database();
    const sql = `
        SELECT d.ID_disciplina, d.Nome
        FROM Professor_Disciplina pd
        JOIN Disciplina d ON pd.ID_disciplina = d.ID_disciplina
        WHERE pd.ID_professor = ?
        ORDER BY d.Nome
    `;

    try {
        const rows = await db.ExecutaComando(sql, [id_professor]);
        return rows.map(row => ({
            ID_disciplina: row.ID_disciplina,
            Nome: row.Nome
        }));
    } catch (error) {
        console.error("Erro ao listar disciplinas do professor:", error);
        return [];
    }
}

}

module.exports = ProfessorModel;
