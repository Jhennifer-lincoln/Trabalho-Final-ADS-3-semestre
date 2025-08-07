document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("btn-cadastrar").addEventListener("click", function (event) {
    event.preventDefault();
    cadastrarSerie();
  });

  function limparValidacao() {
    document.querySelectorAll(".form-control").forEach(el => el.style.borderColor = "#ced4da");
    const msg = document.getElementById("mensagem");
    msg.classList.add("d-none");
    msg.innerText = "";
  }

  function destacarCampos(lista) {
    lista.forEach(id => {
      document.getElementById(id).style.borderColor = "red";
    });

    const msg = document.getElementById("mensagem");
    msg.classList.remove("d-none");
    msg.classList.add("alert-danger");
    msg.innerText = "Preencha corretamente os campos destacados!";
  }

  function mostrarErroServidor(texto) {
    const msg = document.getElementById("mensagem");
    msg.classList.remove("d-none");
    msg.classList.add("alert-danger");
    msg.innerText = texto;
  }

  function cadastrarSerie() {
    limparValidacao();

    let inputNome = document.getElementById("nome");
    let inputDescricao = document.getElementById("descricao");
    let inputAno = document.getElementById("anoLetivo_id");

    let listaValidacao = [];

    if (inputNome.value.trim().length < 3) listaValidacao.push("nome");
    if (inputDescricao.value.trim().length < 10) listaValidacao.push("descricao");
    if (inputAno.value === "") listaValidacao.push("anoLetivo_id");

    if (listaValidacao.length === 0) {
      let obj = {
        nome: inputNome.value.trim(),
        descricao: inputDescricao.value.trim(),
        anoLetivo_id: inputAno.value
      };

      fetch('/colaborador/cadastrarSerie', {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(obj)
      })
        .then(res => res.json())
        .then(response => {
          if (response.ok) {
            document.getElementById("formSerie").reset();

            const msg = document.getElementById("mensagem");
            msg.classList.remove("alert-danger");
            msg.classList.add("alert-success");
            msg.classList.remove("d-none");
            msg.innerText = "Série cadastrada com sucesso!";
          } else {
            mostrarErroServidor(response.msg || "Erro ao cadastrar série.");
          }
        })
        .catch(error => {
          mostrarErroServidor("Erro no servidor. Tente novamente.");
          console.error("Erro:", error);
        });
    } else {
      destacarCampos(listaValidacao);
    }
  }
});
