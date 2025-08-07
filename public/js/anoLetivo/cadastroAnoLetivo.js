document.addEventListener("DOMContentLoaded", function () {
    const btnCadastrar = document.getElementById("btn-cadastrar");
    const mensagemErro = document.getElementById("mensagemErro");
    const mensagemSucesso = document.getElementById("mensagemSucesso");

    btnCadastrar.addEventListener("click", function (event) {
        event.preventDefault();
        cadastrarAnoLetivo();
    });

    function limparValidacao() {
        document.querySelectorAll(".form-control").forEach(el => el.style.borderColor = "#ced4da");
        mensagemErro.style.display = "none";
        mensagemSucesso.style.display = "none";
        mensagemErro.innerHTML = "";
        mensagemSucesso.innerHTML = "";
    }

    function cadastrarAnoLetivo() {
        limparValidacao();

        let inputAno = document.getElementById("ano");
        let inputDias = document.getElementById("diasLetivo");

        let listaValidacao = [];

        if (inputAno.value.trim() === "") listaValidacao.push("Ano");
        if (inputDias.value.trim() === "") listaValidacao.push("Dias Letivos");

        if (listaValidacao.length === 0) {
            let obj = {
                ano: inputAno.value,
                diasLetivo: inputDias.value
            };

            fetch('/colaborador/cadastrarAnoLetivo', {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(obj)
            })
            .then(res => res.json())
            .then(response => {
                if (response.ok) {
                    mensagemSucesso.innerHTML = response.msg;
                    mensagemSucesso.style.display = "block";
                    document.getElementById("formAnoLetivo").reset();
                } else {
                    mensagemErro.innerHTML = response.msg;
                    mensagemErro.style.display = "block";
                }
            })
            .catch(error => {
                mensagemErro.innerHTML = "Erro ao comunicar com o servidor.";
                mensagemErro.style.display = "block";
                console.error("Erro:", error);
            });
        } else {
            destacarCampos(listaValidacao);
            mensagemErro.innerHTML = "Preencha corretamente os campos indicados: " + listaValidacao.join(", ");
            mensagemErro.style.display = "block";
        }
    }

    function destacarCampos(lista) {
        lista.forEach(campo => {
            const el = campo === "Ano" ? document.getElementById("ano") : document.getElementById("diasLetivo");
            if(el) el.style.borderColor = "red";
        });
    }

});
