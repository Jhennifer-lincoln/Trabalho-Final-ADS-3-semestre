document.addEventListener("DOMContentLoaded", () => {
    const filtroNome = document.getElementById("filtroNome");
    const filtroCpf = document.getElementById("filtroCpf");
    const filtroStatus = document.getElementById("filtroStatus");
    const linhas = document.querySelectorAll("table tbody tr");

    function aplicarFiltros() {
      const nomeValor = filtroNome.value.toLowerCase();
      const cpfValor = filtroCpf.value;
      const statusValor = filtroStatus.value;

      linhas.forEach(linha => {
        const nome = linha.cells[0].textContent.toLowerCase();
        const cpf = linha.cells[2].textContent;
        const statusTexto = linha.cells[4].textContent.trim().toLowerCase(); // "ativo" ou "inativo"

        const condNome = nome.includes(nomeValor);
        const condCpf = cpf.includes(cpfValor);
        const condStatus = statusValor === "" || statusTexto === statusValor;

        linha.style.display = (condNome && condCpf && condStatus) ? "" : "none";
      });
    }

    filtroNome.addEventListener("input", aplicarFiltros);
    filtroCpf.addEventListener("input", aplicarFiltros);
    filtroStatus.addEventListener("change", aplicarFiltros);
  });