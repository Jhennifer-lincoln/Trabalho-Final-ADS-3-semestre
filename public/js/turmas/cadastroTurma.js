document.addEventListener("DOMContentLoaded", function() {
    document.getElementById("btn-cadastrar").addEventListener("click", function(event) {
        event.preventDefault();
        cadastrarTurma();
    });

    function limparValidacao() {
        document.querySelectorAll(".form-control").forEach(el => el.style.borderColor = "#ced4da");
    }

    function cadastrarTurma() {
        limparValidacao();

        let inputNome = document.getElementById("nome");
        let inputSerieId = document.getElementById("serie_id");
        let inputSalaId = document.getElementById("sala_id");

        let listaValidacao = [];

        if (inputNome.value === "") listaValidacao.push("nome");
        if (inputSerieId.value === "") listaValidacao.push("serie_id");
        if (inputSalaId.value === "") listaValidacao.push("sala_id");

        if (listaValidacao.length === 0) {
            let obj = {
                nome: inputNome.value,
                serie_id: inputSerieId.value,
                sala_id: inputSalaId.value
            };

            console.log("Enviando para o servidor:", JSON.stringify(obj));

            fetch('/colaborador/cadastrarTurma', {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(obj)
            })
            .then(res => res.json())
            .then(response => {
                if (response.ok) {
                    alert("Turma cadastrada com sucesso!");
                    document.getElementById("form-cadastro-turma").reset();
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