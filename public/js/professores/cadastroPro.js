document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("cadastro-professor-form");
  const btnCadastrar = document.getElementById("btn-cadastrar");

  btnCadastrar.addEventListener("click", function (event) {
    event.preventDefault();
    cadastrar();
  });

  function limparValidacao() {
    document.querySelectorAll(".form-control").forEach(el => {
      el.style.borderColor = "#ced4da";
      el.classList.remove("is-invalid");
    });
    esconderAlerta();
  }

  function mostrarAlerta(msg, tipo = "danger") {
    let alerta = document.getElementById("alerta-mensagem");
    if (!alerta) {
      alerta = document.createElement("div");
      alerta.id = "alerta-mensagem";
      alerta.className = `alert alert-${tipo} mt-3`;
      form.prepend(alerta);
    }
    alerta.textContent = msg;
    alerta.className = `alert alert-${tipo} mt-3`;
    alerta.style.display = "block";
  }

  function esconderAlerta() {
    const alerta = document.getElementById("alerta-mensagem");
    if (alerta) {
      alerta.style.display = "none";
    }
  }

  async function verificarCpfDuplicado(cpf) {
    const response = await fetch(`/colaborador/verificarCpf/${encodeURIComponent(cpf)}`);
    if (!response.ok) throw new Error("Erro na verificação de CPF");
    const data = await response.json();
    return data.exists;
  }

  async function verificarEmailDuplicado(email) {
    const response = await fetch(`/colaborador/verificarEmail/${encodeURIComponent(email)}`);
    if (!response.ok) throw new Error("Erro na verificação de Email");
    const data = await response.json();
    return data.exists;
  }

  async function cadastrar() {
    limparValidacao();

    const inputNome = document.getElementById("nome");
    const inputCPF = document.getElementById("cpf");
    const inputDataNascimento = document.getElementById("data_nascimento");
    const inputEmail = document.getElementById("email");
    const inputSenha = document.getElementById("senha");
    const inputTelefone = document.getElementById("telefone");
    const inputEndereco = document.getElementById("endereco");
    const inputCidade = document.getElementById("cidade");
    const selectAtivo = document.getElementById("ativo");

    let listaValidacao = [];

    if (inputNome.value.trim() === "") listaValidacao.push("nome");
    if (inputCPF.value.trim() === "") listaValidacao.push("cpf");
    if (inputDataNascimento.value.trim() === "") listaValidacao.push("data_nascimento");
    if (inputEmail.value.trim() === "") listaValidacao.push("email");
    if (inputSenha.value.trim() === "") listaValidacao.push("senha");
    if (inputTelefone.value.trim() === "") listaValidacao.push("telefone");
    if (inputEndereco.value.trim() === "") listaValidacao.push("endereco");
    if (inputCidade.value.trim() === "") listaValidacao.push("cidade");
    if (selectAtivo.value.trim() === "") listaValidacao.push("ativo");

    if (listaValidacao.length > 0) {
      destacarCampos(listaValidacao);
      mostrarAlerta("Preencha corretamente os campos indicados!");
      return;
    }

    try {
      const cpfDuplicado = await verificarCpfDuplicado(inputCPF.value.trim());
      if (cpfDuplicado) {
        inputCPF.style.borderColor = "red";
        mostrarAlerta("CPF já cadastrado!");
        inputCPF.focus();
        return;
      }

      const emailDuplicado = await verificarEmailDuplicado(inputEmail.value.trim());
      if (emailDuplicado) {
        inputEmail.style.borderColor = "red";
        mostrarAlerta("Email já cadastrado!");
        inputEmail.focus();
        return;
      }
    } catch (error) {
      mostrarAlerta("Erro ao verificar duplicidade. Tente novamente.");
      console.error(error);
      return;
    }

    const obj = {
      nome: inputNome.value.trim(),
      cpf: inputCPF.value.trim(),
      data_nascimento: inputDataNascimento.value.trim(),
      email: inputEmail.value.trim(),
      senha: inputSenha.value.trim(),
      telefone: inputTelefone.value.trim(),
      endereco: inputEndereco.value.trim(),
      cidade: inputCidade.value.trim(),
      ativo: selectAtivo.value.trim()
    };

    fetch('/colaborador/cadastrarProfessor', {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(obj)
    })
      .then(res => res.json())
      .then(response => {
        if (response.ok) {
          mostrarAlerta("Professor cadastrado com sucesso!", "success");
          form.reset();
        } else {
          mostrarAlerta("Erro ao cadastrar: " + response.msg);
        }
      })
      .catch(error => {
        mostrarAlerta("Erro inesperado ao cadastrar professor.");
        console.error("Erro:", error);
      });
  }

  function destacarCampos(lista) {
    lista.forEach(id => {
      const el = document.getElementById(id);
      el.style.borderColor = "red";
    });
  }
});
