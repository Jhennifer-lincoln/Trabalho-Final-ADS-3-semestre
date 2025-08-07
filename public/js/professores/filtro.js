 document.addEventListener("DOMContentLoaded", () => {
    const filtroNome = document.getElementById("filtroNome");
    const filtroCpf = document.getElementById("filtroCpf");
    const linhas = document.querySelectorAll("table tbody tr");

    function aplicarFiltros() {
      const nomeValor = filtroNome.value.toLowerCase();
      const cpfValor = filtroCpf.value;

      linhas.forEach(linha => {
        const nome = linha.cells[0].textContent.toLowerCase();
        const cpf = linha.cells[2].textContent;

        const condNome = nome.includes(nomeValor);
        const condCpf = cpf.includes(cpfValor);

        linha.style.display = (condNome && condCpf) ? "" : "none";
      });
    }

    filtroNome.addEventListener("input", aplicarFiltros);
    filtroCpf.addEventListener("input", aplicarFiltros);
  });