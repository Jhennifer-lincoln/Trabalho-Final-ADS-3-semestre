document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("btn-cadastrar").addEventListener("click", function (event) {
        event.preventDefault();
        cadastrar();
    });

    function limparValidacao() {
        document.querySelectorAll(".form-control").forEach(el => el.style.borderColor = "#ced4da");
    }

    function cadastrar() {
        limparValidacao();

        let inputTitulo = document.getElementById("titulo");
        let inputDescricao = document.getElementById("descricao");
        let inputDataEntrega = document.getElementById("data_entrega");
        let selectTurma = document.getElementById("id_turma");
        let selectDisciplina = document.getElementById("id_disciplina");
        let selectProfessor = document.getElementById("id_professor");

        let listaValidacao = [];

        if (inputTitulo.value === "") listaValidacao.push("titulo");
        if (inputDescricao.value === "") listaValidacao.push("descricao");
        if (inputDataEntrega.value === "") listaValidacao.push("data_entrega");
        if (selectTurma.value === "") listaValidacao.push("id_turma");
        if (selectDisciplina.value === "") listaValidacao.push("id_disciplina");
        if (selectProfessor.value === "") listaValidacao.push("id_professor");

        if (listaValidacao.length === 0) {
            let obj = {
                titulo: inputTitulo.value,
                descricao: inputDescricao.value,
                data_entrega: inputDataEntrega.value,
                id_turma: selectTurma.value,
                id_disciplina: selectDisciplina.value,
                id_professor: selectProfessor.value
            };

            console.log("Enviando para o servidor:", JSON.stringify(obj));

            fetch('/professor/cadastrarAtividade', {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(obj)
            })
            .then(res => res.json())
            .then(response => {
                if (response.ok) {
                    alert("Atividade cadastrada com sucesso!");
                    document.getElementById("cadastro-atividade-form").reset();
                } else {
                    alert("Erro ao cadastrar: " + response.msg);
                }
            })
            .catch(error => console.error("Erro:", error));
        } else {
            destacarCampos(listaValidacao);
        }
    }

    function destacarCampos(lista) {
        lista.forEach(id => {
            document.getElementById(id).style.borderColor = "red";
        });
        alert("Preencha corretamente os campos indicados!");
    }
});
