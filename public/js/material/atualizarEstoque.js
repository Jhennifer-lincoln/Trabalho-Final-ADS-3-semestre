document.addEventListener("DOMContentLoaded", function () {
  console.log("DEBUG - DOM totalmente carregado");

  const form = document.getElementById("formAtualizarEstoque");
  console.log("DEBUG - Formulário capturado:", form);

  if (!form) {
    console.error("ERRO - Formulário não encontrado. Verifique o ID 'formAtualizarEstoque'");
    return;
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    console.log("DEBUG - Evento de submit disparado");

    const id = document.getElementById("estoqueMaterialId").value;
    const novaQuantidade = document.getElementById("novaQuantidade").value.trim();

    console.log("DEBUG - ID do material:", id);
    console.log("DEBUG - Nova quantidade:", novaQuantidade);

    if (!novaQuantidade || isNaN(novaQuantidade) || Number(novaQuantidade) < 0) {
      alert("Informe uma quantidade válida (número maior ou igual a 0).");
      document.getElementById("novaQuantidade").style.borderColor = "red";
      return;
    } else {
      document.getElementById("novaQuantidade").style.borderColor = "#ced4da";
    }

    const dados = { quantidade: Number(novaQuantidade) };
    console.log("DEBUG - Dados prontos para envio:", dados);

    try {
      const resposta = await fetch(`/material/${id}/estoque`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(dados)
      });

      console.log("DEBUG - Requisição enviada. Status:", resposta.status);

      const tipo = resposta.headers.get("content-type");
      let dadosResposta = {};
      if (tipo && tipo.includes("application/json")) {
        dadosResposta = await resposta.json();
        console.log("DEBUG - Resposta JSON recebida:", dadosResposta);
      }

      if (!resposta.ok) {
        console.error("ERRO - Resposta com erro:", resposta.status, dadosResposta);
        throw new Error(dadosResposta.erro || "Erro ao atualizar estoque.");
      }

      alert("Estoque atualizado com sucesso!");
      const modal = bootstrap.Modal.getInstance(document.getElementById('modalAtualizarEstoque'));
      modal.hide();
      location.reload();

    } catch (erro) {
      console.error("ERRO - Falha na requisição:", erro);
      alert("Erro ao comunicar com o servidor: " + erro.message);
    }
  });
});
