document.addEventListener("DOMContentLoaded", function () {
    let idSelecionado = null;
    let anoSelecionado = null;
  
    const modal = new bootstrap.Modal(document.getElementById("modalConfirmacao"));
    const btnConfirmar = document.getElementById("btnConfirmarExclusao");
    const spanAno = document.getElementById("anoExibir");
  
    document.querySelectorAll(".excluir-ano").forEach(btn => {
      btn.addEventListener("click", function () {
        idSelecionado = this.getAttribute("data-id");
        anoSelecionado = this.getAttribute("data-ano");
        spanAno.textContent = anoSelecionado;
        modal.show();
      });
    });
  
    btnConfirmar.addEventListener("click", function () {
      fetch(`/colaborador/excluirAnoLetivo/${idSelecionado}`, {
        method: "DELETE"
      })
      .then(res => res.json())
      .then(response => {
        if (response.ok) {
          location.reload();
        } else {
          alert("Erro: " + response.msg);
        }
      })
      .catch(err => {
        console.error("Erro ao excluir:", err);
        alert("Erro ao excluir. Tente novamente.");
      });
    });
  });
  