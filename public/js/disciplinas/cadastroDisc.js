document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("cadastro-disciplina-form");
  const btnCadastrar = document.getElementById("btn-cadastrar");
  const msgArea = document.createElement("div");
  form.prepend(msgArea);

  btnCadastrar.addEventListener("click", function (event) {
    event.preventDefault();
    cadastrar();
  });

  function limparValidacao() {
    document.querySelectorAll(".form-control").forEach(el => el.classList.remove("is-invalid"));
    msgArea.innerHTML = "";
  }

  function cadastrar() {
    limparValidacao();

    let inputNome = document.getElementById("nome");
    let inputCargaHoraria = document.getElementById("carga_horaria");
    let inputDescricao = document.getElementById("descricao");

    let listaValidacao = [];

    if (inputNome.value.trim() === "") listaValidacao.push("nome");
    if (inputCargaHoraria.value.trim() === "" || parseInt(inputCargaHoraria.value) <= 0) listaValidacao.push("carga_horaria");
    if (inputDescricao.value.trim() === "") listaValidacao.push("descricao");

    if (listaValidacao.length === 0) {
      let obj = {
        nome: inputNome.value.trim(),
        carga_horaria: parseInt(inputCargaHoraria.value),
        descricao: inputDescricao.value.trim()
      };

      fetch("/colaborador/cadastrarDisciplina", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(obj)
      })
      .then(res => {
        if (!res.ok) throw new Error("Resposta do servidor não OK");
        return res.text(); // pega o texto bruto para tentar parsear
      })
      .then(text => {
        try {
          const json = JSON.parse(text);
          if (json.ok) {
            mostrarMensagem("Disciplina cadastrada com sucesso!", "success");
            form.reset();
          } else {
            mostrarMensagem("Erro ao cadastrar: " + json.msg, "danger");
          }
        } catch {
          mostrarMensagem("Resposta do servidor inesperada.", "danger");
          console.error("Resposta não é JSON válida:", text);
        }
      })
      .catch(error => {
        console.error("Erro:", error);
        mostrarMensagem("Erro ao se comunicar com o servidor.", "danger");
      });
    } else {
      destacarCampos(listaValidacao);
      mostrarMensagem("Preencha corretamente os campos destacados!", "danger");
    }
  }

  function destacarCampos(lista) {
    lista.forEach(id => {
      const el = document.getElementById(id);
      el.classList.add("is-invalid");
    });
  }

  function mostrarMensagem(texto, tipo) {
    msgArea.innerHTML = `
      <div class="alert alert-${tipo} alert-dismissible fade show" role="alert">
        ${texto}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Fechar"></button>
      </div>
    `;
  }
});
