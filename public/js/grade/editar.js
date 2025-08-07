// editar.js

// Expõe a função no escopo global
window.abrirModalEdicao = async function(id_grade) {
  try {
    console.log("🟡 Abrindo modal para grade ID:", id_grade);

    const resposta = await fetch(`/gradecurricular/${id_grade}`);
    if (!resposta.ok) throw new Error(`Erro HTTP: ${resposta.status}`);

    const grade = await resposta.json();
    console.log("✅ Dados da grade recebidos:", grade);

    // Preencher os campos do modal
    document.getElementById('id_grade_editar').value = grade.id_grade;
    document.getElementById('serie_id_editar').value = grade.serie.id;
    document.getElementById('anoLetivo_id_editar').value = grade.anoLetivo.id;
    document.getElementById('carga_horaria_editar').value = grade.carga_horaria;

    const select = document.getElementById('disciplinas_editar');
    Array.from(select.options).forEach(option => {
      option.selected = grade.disciplinas.some(d => d.ID_disciplina === parseInt(option.value));
    });

    // Exibir o modal
    const modal = new bootstrap.Modal(document.getElementById('modalEditar'));
    modal.show();
  } catch (error) {
    alert("Erro ao carregar dados para edição.");
    console.error("❌ Erro ao abrir modal de edição:", error);
  }
}

// Salvar alterações
window.addEventListener('DOMContentLoaded', () => {
  const formEditar = document.getElementById("formEditar");
  formEditar.addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = document.getElementById("id_grade_editar").value;
    const serie_id = document.getElementById("serie_id_editar").value;
    const anoLetivo_id = document.getElementById("anoLetivo_id_editar").value;
    const carga_horaria = document.getElementById("carga_horaria_editar").value;
    const disciplinas = Array.from(document.getElementById("disciplinas_editar").selectedOptions).map(opt => opt.value);

    const dados = { serie_id, anoLetivo_id, carga_horaria, disciplinas };

    try {
      const resposta = await fetch(`/gradecurricular/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados),
      });

      const json = await resposta.json();
      if (json.ok) {
        alert("Grade atualizada com sucesso!");
        location.reload();
      } else {
        alert("Erro ao atualizar: " + (json.erro || json.msg));
      }
    } catch (erro) {
      console.error("Erro ao salvar edição:", erro);
      alert("Erro na requisição.");
    }
  });
});