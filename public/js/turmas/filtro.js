 document.addEventListener("DOMContentLoaded", function () {
    const filtroTurma = document.getElementById("filtroNomeTurma");
    const filtroSerie = document.getElementById("filtroSerie");
    const linhas = document.querySelectorAll("table tbody tr");

    function aplicarFiltros() {
      const termoTurma = filtroTurma.value.toLowerCase();
      const termoSerie = filtroSerie.value.toLowerCase();

      linhas.forEach(linha => {
        const nomeTurma = linha.cells[0].textContent.toLowerCase();
        const nomeSerie = linha.cells[1].textContent.toLowerCase();

        const correspondeTurma = termoTurma === "" || nomeTurma.includes(termoTurma);
        const correspondeSerie = termoSerie === "" || nomeSerie.includes(termoSerie);

        linha.style.display = (correspondeTurma && correspondeSerie) ? "" : "none";
      });
    }

    filtroTurma.addEventListener("input", aplicarFiltros);
    filtroSerie.addEventListener("input", aplicarFiltros);
  });