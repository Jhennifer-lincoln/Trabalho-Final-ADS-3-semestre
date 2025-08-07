 document.addEventListener("DOMContentLoaded", () => {
    const filtroNome = document.getElementById("filtroNome");
    const filtroAno = document.getElementById("filtroAno");
    const linhas = document.querySelectorAll("table tbody tr");

    function aplicarFiltros() {
      const termoNome = filtroNome.value.toLowerCase();
      const termoAno = filtroAno.value;

      linhas.forEach(linha => {
        const nome = linha.cells[0].textContent.toLowerCase();
        const ano = linha.cells[2].textContent;

        const correspondeNome = termoNome === "" || nome.includes(termoNome);
        const correspondeAno = termoAno === "" || ano.includes(termoAno);

        linha.style.display = (correspondeNome && correspondeAno) ? "" : "none";
      });
    }

    filtroNome.addEventListener("input", aplicarFiltros);
    filtroAno.addEventListener("input", aplicarFiltros);
  });