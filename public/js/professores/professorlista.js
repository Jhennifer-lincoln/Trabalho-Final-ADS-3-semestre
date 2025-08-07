document.addEventListener("DOMContentLoaded", () => {
  const modalExclusao = new bootstrap.Modal(document.getElementById("modalConfirmarExclusao"));
  const modalListagem = new bootstrap.Modal(document.getElementById("modalListagem"));
  const btnConfirmarExclusao = document.getElementById("btnConfirmarExclusao");
  const mensagemExclusao = document.getElementById("mensagemExclusao");
  const erroExclusao = document.getElementById("erroExclusao");
  const modalTitulo = document.getElementById("modalTitulo");
  const modalCorpo = document.getElementById("modalCorpo");

  let idSelecionado = null;

  document.querySelectorAll(".btn-excluir").forEach(btn => {
    btn.addEventListener("click", () => {
      idSelecionado = btn.dataset.id;
      const nome = btn.dataset.nome;
      erroExclusao.classList.add("d-none");
      mensagemExclusao.textContent = `Deseja realmente excluir o professor "${nome}"?`;
      modalExclusao.show();
    });
  });

  btnConfirmarExclusao.addEventListener("click", async () => {
    const possuiRelacoes = await temRelacoes(idSelecionado);
    if (possuiRelacoes) {
      erroExclusao.textContent = "Não é possível excluir: o professor possui relacionamentos.";
      erroExclusao.classList.remove("d-none");
    } else {
      const resposta = await fetch(`/colaborador/excluirProfessor/${idSelecionado}`, {
        method: "DELETE"
      });
      if (resposta.ok) {
        location.reload();
      } else {
        erroExclusao.textContent = "Erro ao excluir professor.";
        erroExclusao.classList.remove("d-none");
      }
    }
  });

  const botoesListagem = [
    { seletor: ".btn-atividade", tipo: "atividades" },
    { seletor: ".btn-forum", tipo: "foruns" },
    { seletor: ".btn-aviso", tipo: "avisos" },
    { seletor: ".btn-professor-disciplina", tipo: "disciplinas" }
  ];

  botoesListagem.forEach(({ seletor, tipo }) => {
    document.querySelectorAll(seletor).forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.id;
        const nome = btn.dataset.nome;
        modalTitulo.textContent = `${tipo.charAt(0).toUpperCase() + tipo.slice(1)} de ${nome}`;
        modalCorpo.innerHTML = "Carregando...";

        try {
          const resposta = await fetch(`/colaborador/professor/${tipo}/${id}`);
          const dados = await resposta.json();

          if (dados.length === 0) {
            modalCorpo.innerHTML = "<div class='alert alert-warning text-center'>Nenhum item encontrado.</div>";
          } else {
            const colunas = Object.keys(dados[0]);
            let html = "<div class='table-responsive'><table class='table table-sm table-bordered table-striped'>";
            html += "<thead class='table-dark'><tr>" + colunas.map(c => `<th>${c}</th>`).join("") + "</tr></thead>";
            html += "<tbody>" + dados.map(obj => {
              return "<tr>" + colunas.map(c => `<td>${obj[c]}</td>`).join("") + "</tr>";
            }).join("") + "</tbody></table></div>";

            modalCorpo.innerHTML = html;
          }

          modalListagem.show();
        } catch (e) {
          modalCorpo.innerHTML = "<div class='alert alert-danger text-center'>Erro ao carregar dados.</div>";
          modalListagem.show();
        }
      });
    });
  });

  async function temRelacoes(id) {
    try {
      const resposta = await fetch(`/colaborador/professor/temRelacoes/${id}`);
      const json = await resposta.json();
      return json.tem;
    } catch (e) {
      return true;
    }
  }
});
