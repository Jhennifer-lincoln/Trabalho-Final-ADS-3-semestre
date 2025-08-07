 document.addEventListener("DOMContentLoaded", function () {
    const filtroNome = document.getElementById("filtroNome");
    const filtroCarga = document.getElementById("filtroCarga");
    const linhas = document.querySelectorAll("table tbody tr");

    function aplicarFiltros() {
      const nomeBusca = filtroNome.value.toLowerCase();
      const cargaMinima = parseInt(filtroCarga.value) || 0;

      linhas.forEach(linha => {
        const nomeDisciplina = linha.cells[0].textContent.toLowerCase();
        const cargaTexto = linha.cells[1].textContent.replace(" horas", "").trim();
        const carga = parseInt(cargaTexto);

        const correspondeNome = nomeBusca === "" || nomeDisciplina.includes(nomeBusca);
        const correspondeCarga = isNaN(carga) || carga >= cargaMinima;

        linha.style.display = (correspondeNome && correspondeCarga) ? "" : "none";
      });
    }

    filtroNome.addEventListener("input", aplicarFiltros);
    filtroCarga.addEventListener("input", aplicarFiltros);
  });