document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.btn-turmas').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.id;
      const res = await fetch(`/colaborador/sala/turmas/${id}`);
      const turmas = await res.json();
      const corpo = document.getElementById('modalCorpo');
      if (turmas.length) {
        corpo.innerHTML = `<ul class="list-group">${
          turmas.map(t => `<li class="list-group-item">${t.nome}</li>`).join('')
        }</ul>`;
      } else {
        corpo.innerHTML = `<div class="alert alert-warning">Nenhuma turma nesta sala.</div>`;
      }
      new bootstrap.Modal(document.getElementById('modalListagem')).show();
    });
  });
});
