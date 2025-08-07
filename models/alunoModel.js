const Database = require("../utils/database");

class AlunoModel {
    #id_aluno;
    #nome;
    #cpf;
    #data_nascimento;
    #email;
    #senha;
    #ativo;
    #responsavel_id;
    #endereco;
    #cep;
    #naturalidade;
    #sexo;

    get id_aluno() {
        return this.#id_aluno;
    }
    set id_aluno(value) {
        this.#id_aluno = value;
    }

    get nome() {
        return this.#nome;
    }
    set nome(value) {
        this.#nome = value;
    }

    get cpf() {
        return this.#cpf;
    }
    set cpf(value) {
        this.#cpf = value;
    }

    get data_nascimento() {
        return this.#data_nascimento;
    }
    set data_nascimento(value) {
        this.#data_nascimento = value;
    }

    get email() {
        return this.#email;
    }
    set email(value) {
        this.#email = value;
    }

    get senha() {
        return this.#senha;
    }
    set senha(value) {
        this.#senha = value;
    }

    get ativo() {
        return this.#ativo;
    }
    set ativo(value) {
        this.#ativo = value;
    }

    get responsavel_id() {
        return this.#responsavel_id;
    }
    set responsavel_id(value) {
        this.#responsavel_id = value;
    }

    get endereco() {
        return this.#endereco;
    }
    set endereco(value) {
        this.#endereco = value;
    }

    get cep() {
        return this.#cep;
    }
    set cep(value) {
        this.#cep = value;
    }

    get naturalidade() {
        return this.#naturalidade;
    }
    set naturalidade(value) {
        this.#naturalidade = value;
    }

    get sexo() {
        return this.#sexo;
    }
    set sexo(value) {
        this.#sexo = value;
    }

    constructor(id_aluno, nome, cpf, data_nascimento, email, senha, ativo, responsavel_id, endereco, cep, naturalidade, sexo) {
        this.#id_aluno = id_aluno;
        this.#nome = nome;
        this.#cpf = cpf;
        this.#data_nascimento = data_nascimento;
        this.#email = email;
        this.#senha = senha;
        this.#ativo = ativo;
        this.#responsavel_id = responsavel_id;
        this.#endereco = endereco;
        this.#cep = cep;
        this.#naturalidade = naturalidade;
        this.#sexo = sexo;
    }

    async obter(id) {
        const sql = "SELECT * FROM Aluno WHERE ID_aluno = ?";
        const valores = [id];
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql, valores);
        let lista = [];

        for (let i = 0; i < rows.length; i++) {
            lista.push(new AlunoModel(
                rows[i]["ID_aluno"],
                rows[i]["Nome"],
                rows[i]["CPF"],
                rows[i]["Data_nascimento"],
                rows[i]["email"],
                rows[i]["senha"],
                rows[i]["ativo"],
                rows[i]["Responsavel_ID"],
                rows[i]["Endereco"],
                rows[i]["CEP"],
                rows[i]["Naturalidade"],
                rows[i]["Sexo"]
            ));
        }
        //console.log(" Resultado do banco para aluno:", rows);
        return lista;
    }
    async listarRelatorioDetalhado() {
    const sql = `
        SELECT 
            a.ID_aluno,
            a.Nome AS nome_aluno,
            a.email,
            a.CPF,
            a.Data_nascimento,
            a.Sexo,
            a.Naturalidade,
            a.Endereco,
            a.CEP,
            MAX(r.Nome) AS nome_responsavel,
            MAX(r.email) AS email_responsavel,
            MAX(r.telefone) AS telefone_responsavel,
            MAX(s.Nome) AS serie,
            MAX(t.Nome) AS turma,
            MAX(al.Ano) AS ano_letivo,
            GROUP_CONCAT(DISTINCT d.Nome SEPARATOR ', ') AS disciplinas
        FROM Aluno a
        LEFT JOIN Responsavel r ON a.Responsavel_ID = r.ID_responsavel
        LEFT JOIN Matricula m ON m.Aluno_ID = a.ID_aluno
        LEFT JOIN Serie s ON m.Serie_ID = s.ID_serie
        LEFT JOIN Turma t ON m.Turma_ID = t.ID_turma
        LEFT JOIN AnoLetivo al ON m.AnoLetivo_ID = al.ID_anoLetivo
        LEFT JOIN Turma_Disciplina td ON td.Turma_ID = t.ID_turma
        LEFT JOIN Disciplina d ON td.Disciplina_ID = d.ID_disciplina
        GROUP BY a.ID_aluno
        ORDER BY a.Nome
    `;
    const banco = new Database();
    const rows = await banco.ExecutaComando(sql);
    return rows;
}

    async validar(email, senha) {
        const sql = `SELECT * FROM Aluno WHERE email = ? AND senha = ? AND ativo = 1`;
        const valores = [email, senha];
        const banco = new Database();
        const rows = await banco.ExecutaComando(sql, valores);

        if (rows.length > 0) {
            return {
                id: rows[0]["ID_aluno"],
                nome: rows[0]["Nome"],
                email: rows[0]["email"]
            };
        }

        return null;
    }

    async gravar() {
        const sql = `INSERT INTO Aluno (Nome, CPF, Data_nascimento, email, senha, ativo, Responsavel_ID, Endereco, CEP, Naturalidade, Sexo) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
        const valores = [this.#nome, this.#cpf, this.#data_nascimento, this.#email, this.#senha, this.#ativo, this.#responsavel_id, this.#endereco, this.#cep, this.#naturalidade, this.#sexo];
        const banco = new Database();
        return await banco.ExecutaComandoNonQuery(sql, valores);
    }
    
 async ativar(id) {
  const db = new Database();
  const sql = "UPDATE Aluno SET Ativo = 1 WHERE ID_aluno = ?";
  const resultado = await db.ExecutaComandoNonQuery(sql, [id]);
  return resultado > 0; // precisa retornar true se afetou linhas
}

    async listar() {
        let sql = "SELECT * FROM Aluno";
        let banco = new Database();
        let lista = [];
        let rows = await banco.ExecutaComando(sql);
        for (let i = 0; i < rows.length; i++) {
            lista.push(new AlunoModel(
                rows[i]["ID_aluno"],
                rows[i]["Nome"],
                rows[i]["CPF"],
                rows[i]["Data_nascimento"],
                rows[i]["email"],
                rows[i]["senha"],
                rows[i]["ativo"],
                rows[i]["Responsavel_ID"],
                rows[i]["Endereco"],
                rows[i]["CEP"],
                rows[i]["Naturalidade"],
                rows[i]["Sexo"]
            ));
        }
        return lista;
    }
async obterDetalhado(id) {
  const banco = new Database();

  // Consulta 1: Dados pessoais do aluno
  const sqlAluno = `
    SELECT 
      a.ID_aluno,
      a.Nome AS nome,
      a.email,
      a.CPF AS cpf,
      a.Data_nascimento AS data_nascimento,
      a.Sexo AS sexo,
      a.Naturalidade AS naturalidade,
      a.Endereco AS endereco,
      a.CEP AS cep,
      a.Responsavel_ID AS responsavel_id
    FROM Aluno a
    WHERE a.ID_aluno = ?
  `;
  const [aluno] = await banco.ExecutaComando(sqlAluno, [id]);
  if (!aluno) return [];

  // Consulta 2: Dados acadêmicos
  const sqlAcademico = `
    SELECT 
      MAX(s.Nome) AS serie,
      MAX(t.Nome) AS turma,
      MAX(al.Ano) AS ano_letivo,
      GROUP_CONCAT(DISTINCT d.Nome SEPARATOR ', ') AS disciplinas
    FROM Matricula m
    LEFT JOIN Serie s ON m.Serie_ID = s.ID_serie
    LEFT JOIN Turma t ON m.Turma_ID = t.ID_turma
    LEFT JOIN AnoLetivo al ON m.AnoLetivo_ID = al.ID_anoLetivo
    LEFT JOIN Turma_Disciplina td ON td.Turma_ID = t.ID_turma
    LEFT JOIN Disciplina d ON td.Disciplina_ID = d.ID_disciplina
    WHERE m.Aluno_ID = ?
  `;
  const [academico] = await banco.ExecutaComando(sqlAcademico, [id]);

  // Junta as informações e retorna
  return [{ ...aluno, ...academico }];
}

    async listarPorDisciplina(id_disciplina, id_turma) {
        const db = new Database();
        const sql = `
        SELECT DISTINCT a.ID_aluno, a.Nome
        FROM Aluno a
        INNER JOIN Matricula m ON a.ID_aluno = m.Aluno_ID
        INNER JOIN Turma t ON m.Turma_ID = t.ID_turma
        INNER JOIN Turma_Disciplina td ON t.ID_turma = td.Turma_ID
        WHERE td.Disciplina_ID = ? AND t.ID_turma = ?
    `;
        return await db.ExecutaComando(sql, [id_disciplina, id_turma]);
    }

    async buscarEntregasDoAluno(idAluno) {
        const sql = `
            SELECT 
                e.ID_entrega,
                e.Caminho_arquivo,
                e.Data_entrega,
                e.Nota,
                e.Comentario,
                a.Titulo AS Atividade
            FROM Entrega e
            LEFT JOIN Atividade a ON a.ID_atividade = e.ID_atividade
            WHERE e.ID_aluno = ?
        `;
        const banco = new Database();
        return await banco.ExecutaComando(sql, [idAluno]);
    }

    async buscarMatriculasDoAluno(idAluno) {
        const sql = `
            SELECT 
                m.ID_Matricula,
                s.Nome AS Serie,
                a.Ano AS AnoLetivo,
                t.Nome AS Turma,
                sa.Nome AS Sala,
                m.Data_Matricula
            FROM Matricula m
            LEFT JOIN Serie s ON s.ID_serie = m.Serie_ID
            LEFT JOIN AnoLetivo a ON a.ID_anoLetivo = m.AnoLetivo_ID
            LEFT JOIN Turma t ON t.ID_turma = m.Turma_ID
            LEFT JOIN Sala sa ON sa.ID_sala = m.Sala_ID
            WHERE m.Aluno_ID = ?
        `;
        const banco = new Database();
        return await banco.ExecutaComando(sql, [idAluno]);
    }

    async buscarMensalidadesDoAluno(idAluno) {
        const sql = `
            SELECT 
                ID_mensalidade,
                Valor,
                DATE_FORMAT(Data_Pagamento, '%d/%m/%Y') AS Data_Pagamento,
                CASE 
                    WHEN Data_Pagamento IS NULL THEN 'Pendente' 
                    ELSE 'Pago' 
                END AS Status
            FROM Mensalidade
            WHERE Aluno_ID = ?
        `;
        const banco = new Database();
        return await banco.ExecutaComando(sql, [idAluno]);
    }

    async buscarNotasDoAluno(idAluno) {
        const sql = `
            SELECT 
                n.ID_nota,
                n.Valor,
                DATE_FORMAT(n.Data_avaliacao, '%d/%m/%Y') AS Data_Avaliacao,
                d.Nome AS Disciplina
            FROM Nota n
            LEFT JOIN Disciplina d ON d.ID_disciplina = n.Disciplina_ID
            WHERE n.Aluno_ID = ?
        `;
        const banco = new Database();
        return await banco.ExecutaComando(sql, [idAluno]);
    }

    async verificaCpfExistente(cpf) {
        const banco = new Database();
        const sql = "SELECT ID_aluno FROM tb_alunos WHERE cpf = ? LIMIT 1";
        const resultado = await banco.ExecutaComando(sql, [cpf]);
        return resultado.length > 0;
    }

    async verificarRelacionamentosDoAluno(idAluno) {
        const banco = new Database();
        const consultas = [
            "SELECT ID_entrega FROM Entrega WHERE ID_aluno = ? LIMIT 1",
            "SELECT ID_nota FROM Nota WHERE Aluno_ID = ? LIMIT 1",
            "SELECT ID_mensalidade FROM Mensalidade WHERE Aluno_ID = ? LIMIT 1",
            "SELECT ID_Matricula FROM Matricula WHERE Aluno_ID = ? LIMIT 1"
        ];

        for (let sql of consultas) {
            const resultado = await banco.ExecutaComando(sql, [idAluno]);
            if (resultado.length > 0) return true;
        }
        return false;
    }

    async excluirAluno(idAluno) {
        const sql = `DELETE FROM Aluno WHERE ID_aluno = ?`;
        const banco = new Database();
        return await banco.ExecutaComando(sql, [idAluno]);
    }

}

module.exports = AlunoModel;
