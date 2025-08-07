async function confirmarExclusao(id) {
  if (!confirm("Deseja realmente excluir esta grade?")) return;

  const res = await fetch(`/gradecurricular/${id}`, { method: "DELETE" });
  const result = await res.json();
  if (res.ok && result.ok) {
    alert("Grade excluída.");
    location.reload();
  } else {
    alert(result.erro || "Erro ao excluir.");
  }
}