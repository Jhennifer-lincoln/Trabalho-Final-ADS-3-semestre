document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("btn-entregar").addEventListener("click", function (event) {
        event.preventDefault();
        entregar();
    });

    function limparValidacao() {
        document.querySelectorAll(".form-control").forEach(el => el.style.borderColor = "#ced4da");
    }

    function entregar() {
        limparValidacao();

        let inputArquivo = document.getElementById("arquivo");
        let inputIdAtividade = document.getElementById("id_atividade");
        let inputIdAluno = document.getElementById("id_aluno");

        let listaValidacao = [];

        if (!inputArquivo.files.length) listaValidacao.push("arquivo");
        if (inputIdAtividade.value === "") listaValidacao.push("id_atividade");
        if (inputIdAluno.value === "") listaValidacao.push("id_aluno");

        if (listaValidacao.length === 0) {
            let dataAtual = new Date();
            let dataFormatada = dataAtual.toISOString(); // formato: 2025-04-07T14:30:00.000Z

            let formData = new FormData();
            formData.append("arquivo", inputArquivo.files[0]);
            formData.append("id_atividade", inputIdAtividade.value);
            formData.append("id_aluno", inputIdAluno.value);
            formData.append("data_entrega", dataFormatada);

            console.log("Enviando entrega para o servidor...");

            fetch("/aluno/entregarAtividade", {
                method: "POST",
                body: formData
            })
            .then(res => res.json())
            .then(response => {
                if (response.ok) {
                    alert("Entrega realizada com sucesso!");
                    window.location.href = "/aluno";
                } else {
                    alert("Erro ao enviar: " + response.msg);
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
