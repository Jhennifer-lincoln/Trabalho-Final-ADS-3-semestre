document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("form-cadastro");
    const botao = document.getElementById("btn-cadastrar");

    botao.addEventListener("click", function (event) {
        event.preventDefault();
        cadastrar();
    });

    function exibirMensagem(mensagem, tipo) {
        const msgDiv = document.getElementById("mensagem-feedback");
        msgDiv.innerHTML = `<div class="alert alert-${tipo}" role="alert">${mensagem}</div>`;
    }

    function limparValidacao() {
        document.querySelectorAll(".form-control").forEach(el => el.style.borderColor = "#ced4da");
        exibirMensagem("", "");
    }

    function destacarCampos(lista) {
        lista.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.borderColor = "red";
        });
        exibirMensagem("Preencha corretamente os campos destacados.", "danger");
    }

    function validarCPF(cpf) {
        cpf = cpf.replace(/[^\d]+/g, '');
        if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;

        let soma = 0, resto;
        for (let i = 1; i <= 9; i++) soma += parseInt(cpf[i - 1]) * (11 - i);
        resto = (soma * 10) % 11;
        if (resto === 10 || resto === 11) resto = 0;
        if (resto !== parseInt(cpf[9])) return false;

        soma = 0;
        for (let i = 1; i <= 10; i++) soma += parseInt(cpf[i - 1]) * (12 - i);
        resto = (soma * 10) % 11;
        if (resto === 10 || resto === 11) resto = 0;
        return resto === parseInt(cpf[10]);
    }

    function aplicarMascaraCPF() {
        const cpf = document.getElementById("cpf");
        cpf.addEventListener("input", () => {
            let v = cpf.value.replace(/\D/g, '');
            if (v.length > 11) v = v.slice(0, 11);
            v = v.replace(/(\d{3})(\d)/, "$1.$2");
            v = v.replace(/(\d{3})(\d)/, "$1.$2");
            v = v.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
            cpf.value = v;
        });
    }

    aplicarMascaraCPF();

    function cadastrar() {
        limparValidacao();

        const campos = [
            "nome", "cpf", "data_nascimento", "email", "senha",
            "endereco", "cep", "naturalidade", "sexo", "responsavel", "ativo"
        ];

        const dados = {};
        const camposVazios = [];

        campos.forEach(id => {
            let valor;
            if (id === "ativo") {
                valor = document.getElementById(id).checked ? true : false;
            } else {
                valor = document.getElementById(id).value.trim();
            }

            if (valor === "" || valor === false) {
                // Para checkbox, só considera vazio se for false?
                // Mas seu controller exige ativo definido, então aceita false
                if (!(id === "ativo" && valor === false)) {
                    camposVazios.push(id);
                }
            }
            if (id === "responsavel") {
                dados["responsavel_id"] = valor;
            } else {
                dados[id] = valor;
            }
        });

        if (camposVazios.length > 0) {
            destacarCampos(camposVazios);
            return;
        }

        const cpfLimpo = dados.cpf.replace(/\D/g, '');
        if (!validarCPF(cpfLimpo)) {
            destacarCampos(["cpf"]);
            exibirMensagem("CPF inválido.", "danger");
            return;
        }

        dados.cpf = cpfLimpo;

        fetch(`/colaborador/verificarCpfAluno/${cpfLimpo}`)
            .then(res => res.json())
            .then(json => {
                if (json.existe) {
                    destacarCampos(["cpf"]);
                    exibirMensagem("Este CPF já está cadastrado.", "danger");
                } else {
                    fetch('/colaborador/cadastrarAluno', {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify(dados)
                    })
                    .then(res => res.json())
                    .then(response => {
                        if (response.ok) {
                            exibirMensagem(response.msg || "Aluno cadastrado com sucesso!", "success");
                            form.reset();
                        } else {
                            exibirMensagem(response.msg || "Erro ao cadastrar aluno.", "danger");
                        }
                    })
                    .catch(error => {
                        exibirMensagem("Erro na comunicação com o servidor.", "danger");
                        console.error(error);
                    });
                }
            })
            .catch(error => {
                exibirMensagem("Erro ao verificar CPF.", "danger");
                console.error(error);
            });
    }
});
