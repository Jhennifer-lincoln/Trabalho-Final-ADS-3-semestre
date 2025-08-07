document.addEventListener("DOMContentLoaded", () => {
  const btnSalvar = document.getElementById("btnSalvarNotas");

  if (btnSalvar) {
    btnSalvar.addEventListener("click", async () => {
      const linhas = document.querySelectorAll("tbody tr");
      const dadosNotas = [];

      const selectDisciplina = document.getElementById("id_disciplina");
      const id_disciplina = selectDisciplina ? selectDisciplina.value : null;

      linhas.forEach(linha => {
        const nomeAluno = linha.querySelector("td").innerText.trim();
        const idAluno = linha.querySelector("td").dataset.idAluno;
        const notaFinalCell = linha.querySelector("td.nota-final strong");

        if (idAluno && notaFinalCell) {
          const nota = parseFloat(notaFinalCell.textContent);
          if (!isNaN(nota)) {
            dadosNotas.push({
              id_aluno: idAluno,
              id_disciplina,
              nota
            });
          }
        }
      });

      if (dadosNotas.length === 0) {
        alert("Erro ao salvar: Nenhuma nota final foi encontrada.");
        return;
      }

      try {
        const resposta = await fetch("/professor/salvarNotas", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            notas: dadosNotas,
            id_disciplina
          })
        });

        const resultado = await resposta.json();
        alert(resultado.msg);
      } catch (err) {
        alert("Erro ao salvar notas.");
        console.error(err);
      }
    });
  }
});
