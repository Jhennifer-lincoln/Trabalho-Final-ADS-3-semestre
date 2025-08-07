// public/js/sala/filtroSala.js

document.addEventListener('DOMContentLoaded', () => {
  const inputFiltro = document.getElementById('filtroSala');
  const tabelaLinhas = () => document.querySelectorAll('table tbody tr');

  // Dispara o filtro sempre que o usuário digitar
  inputFiltro.addEventListener('input', () => {
    const termo = inputFiltro.value.trim().toLowerCase();

    tabelaLinhas().forEach(linha => {
      // A primeira célula da linha contém o nome da sala
      const nomeSala = linha.cells[0].textContent.trim().toLowerCase();
      // Se o nome da sala incluir o termo de busca, mostramos; senão, escondemos
      linha.style.display = nomeSala.includes(termo) ? '' : 'none';
    });
  });
});
