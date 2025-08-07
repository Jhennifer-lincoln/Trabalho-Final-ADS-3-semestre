document.addEventListener("DOMContentLoaded", () => {
  const campoBusca = document.getElementById("campoBusca");
  const linhasTabela = document.querySelectorAll("#tabelaAtividades tbody tr");

  campoBusca.addEventListener("keyup", () => {
    const filtro = campoBusca.value.toLowerCase();

    linhasTabela.forEach(linha => {
      const titulo = linha.querySelector("td:first-child").textContent.toLowerCase();
      linha.style.display = titulo.includes(filtro) ? "" : "none";
    });
  });
});
