document.addEventListener('DOMContentLoaded', () => {
  // Botão Editar
  document.querySelectorAll('.btn-editar').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const nome = btn.dataset.nome;
      const input = document.getElementById('editarNome');
      input.value = nome;
      document.getElementById('btnSalvarEditar').dataset.id = id;
      new bootstrap.Modal(document.getElementById('modalEditar')).show();
    });
  });

  // Salvar edição
  document.getElementById('btnSalvarEditar').addEventListener('click', async () => {
    const btn = document.getElementById('btnSalvarEditar');
    const id = btn.dataset.id;
    const nome = document.getElementById('editarNome').value.trim();
    if (!nome) return alert('Informe um nome válido.');
    const res = await fetch(`/colaborador/editarSala/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome })
    });
    const data = await res.json();
    alert(data.msg);
    if (data.ok) location.reload();
  });

  // Botão Excluir
  document.querySelectorAll('.btn-excluir').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const nome = btn.dataset.nome;
      document.getElementById('btnConfirmarExclusao').dataset.id = id;
      document.getElementById('mensagemExclusao').textContent =
        `Deseja realmente excluir a sala "${nome}"?`;
      new bootstrap.Modal(document.getElementById('modalConfirmarExclusao')).show();
    });
  });

  // Confirmar Exclusão
  document.getElementById('btnConfirmarExclusao').addEventListener('click', async () => {
    const btn = document.getElementById('btnConfirmarExclusao');
    const id = btn.dataset.id;
    const res = await fetch(`/colaborador/excluirSala/${id}`, { method: 'DELETE' });
    const data = await res.json();
    alert(data.msg);
    if (data.ok) {
      document.querySelector(`tr[data-id="${id}"]`).remove();
      new bootstrap.Modal(document.getElementById('modalConfirmarExclusao')).hide();
    }
  });
});
