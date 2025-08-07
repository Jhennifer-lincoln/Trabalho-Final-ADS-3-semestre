document.addEventListener("DOMContentLoaded", () => {
  // Preenche os dados do modal ao clicar em "Avaliar"
  document.querySelectorAll(".btn-avaliar").forEach(button => {
    button.addEventListener("click", () => {
      const idEntrega = button.getAttribute("data-entrega-id");
      const nomeAluno = button.getAttribute("data-nome-aluno");

      document.getElementById("inputIdEntrega").value = idEntrega;
      document.getElementById("inputAluno").value = nomeAluno;
    });
  });

  // Lógica para salvar a avaliação via API REST
  document.getElementById("formAvaliacao").addEventListener("submit", async (event) => {
    event.preventDefault(); // Impede o envio padrão do formulário

    const idEntrega = document.getElementById("inputIdEntrega").value;
    const nota = document.getElementById("inputNota").value;
    const comentario = document.getElementById("inputComentario").value;

    // Validação básica
    if (!nota) {
      alert("Informe a nota.");
      return;
    }

    const dados = {
      id_entrega: idEntrega,
      nota: parseFloat(nota),
      comentario: comentario
    };

    try {
      const resposta = await fetch("/professor/avaliar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(dados)
      });

      const resultado = await resposta.json();

      if (resposta.ok) {
        alert("Avaliação salva com sucesso!");
        document.getElementById("inputNota").value = "";
        document.getElementById("inputComentario").value = "";

        const modal = bootstrap.Modal.getInstance(document.getElementById("modalAvaliacao"));
        modal.hide();
        location.reload();

      } else {
        alert("Erro ao salvar avaliação: " + resultado.msg);
      }
    } catch (erro) {
      console.error("Erro ao enviar dados:", erro);
      alert("Erro ao salvar avaliação.");
    }
  });
});
