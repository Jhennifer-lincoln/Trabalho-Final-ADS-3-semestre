document.addEventListener("DOMContentLoaded", function () {
  const btnCadastrar = document.getElementById("btn-cadastrar-material");
  const form = document.getElementById("formAdicionarMaterial");
  const colaboradorSelect = document.getElementById("colaborador_id");

  function limparValidacao() {
    form.querySelectorAll(".form-control, .form-select").forEach(el => el.style.borderColor = "#ced4da");
  }

  function destacarCampos(ids) {
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.borderColor = "red";
    });
    alert("Preencha corretamente os campos indicados!");
  }

  colaboradorSelect.addEventListener("change", () => {
    console.log("DEBUG - mudou colaborador para:", colaboradorSelect.value);
  });

  btnCadastrar.addEventListener("click", function (event) {
    event.preventDefault();
    limparValidacao();

    const nome = document.getElementById("nome").value.trim();
    const quantidade = document.getElementById("quantidade").value.trim();
    const colaborador_id = colaboradorSelect.value;

    console.log("DEBUG - Dados do formulário:", { nome, quantidade, colaborador_id });

    let camposInvalidos = [];
    if (!nome) camposInvalidos.push("nome");
    if (!quantidade || isNaN(quantidade) || Number(quantidade) <= 0) camposInvalidos.push("quantidade");
    if (!colaborador_id) camposInvalidos.push("colaborador_id");

    if (camposInvalidos.length > 0) {
      destacarCampos(camposInvalidos);
      return;
    }
 

    const data = {
      nome,
      quantidade: Number(quantidade),
      colaborador_id
    };

    console.log("DEBUG - Enviando para o servidor:", data);

    fetch('/material', {
      method: 'POST',
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    })
    .then(async res => {
      const contentType = res.headers.get("content-type");
      let responseData = {};

      if (contentType && contentType.includes("application/json")) {
        responseData = await res.json();
      }

      console.log("DEBUG - Resposta do servidor:", responseData);

      if (!res.ok) {
        throw new Error(responseData.msg || "Erro desconhecido no servidor.");
      }

      alert(responseData.msg || "Material cadastrado com sucesso!");
      form.reset();
      const modal = bootstrap.Modal.getInstance(document.getElementById('modalAdicionarMaterial'));
      modal.hide();
      location.reload();
    })
    .catch(err => {
      console.error("Erro no fetch:", err);
      alert("Erro ao comunicar com o servidor: " + err.message);
    });
  });
});
