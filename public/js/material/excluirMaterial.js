document.addEventListener("DOMContentLoaded", function () {
  console.log("DOM carregado");

  const botoesExcluir = document.querySelectorAll(".btn-excluir-material");
  console.log("Botões encontrados:", botoesExcluir.length);

  botoesExcluir.forEach(botao => {
    botao.addEventListener("click", async function () {
      const id = this.getAttribute("data-id");
      const nome = this.getAttribute("data-nome");

      console.log("Clique no botão de excluir - ID:", id, "Nome:", nome);

      if (!confirm(`Deseja excluir o material "${nome}"?`)) {
        console.log("Exclusão cancelada pelo usuário.");
        return;
      }

      try {
        const resposta = await fetch(`/material/${id}`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json" }
        });

        console.log("Resposta recebida:", resposta);

        const resultado = await resposta.json();
        console.log("Resultado JSON:", resultado);

        if (resposta.ok) {
          alert(`Material "${nome}" excluído com sucesso.`);
          location.reload();
        } else {
          alert(resultado.msg || "Erro ao excluir. Verifique se o material está vinculado a um uso.");
        }
      } catch (erro) {
        console.error("Erro ao excluir material:", erro);
        alert("Erro de conexão com o servidor.");
      }
    });
  });
});
