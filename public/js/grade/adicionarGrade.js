// Validação do Bootstrap
(() => {
  'use strict';
  document.querySelectorAll('.needs-validation').forEach(form => {
    form.addEventListener('submit', e => {
      if (!form.checkValidity()) {
        e.preventDefault();
        e.stopPropagation();
      }
      form.classList.add('was-validated');
    }, false);
  });
})();

// Envio via Fetch com validação, resposta tratada e console.log para debug
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById('gradeForm');

  form.addEventListener('submit', async e => {
    e.preventDefault();

    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      return;
    }

    const alertContainer = document.getElementById('alert-container');
    alertContainer.innerHTML = '';

    const serie_id = document.getElementById('serie_id').value;
    const anoLetivo_id = document.getElementById('anoLetivo_id').value.trim();
    const carga_horaria = document.getElementById('carga_horaria').value.trim();
    const disciplinas = Array.from(document.getElementById('disciplinas').selectedOptions).map(opt => opt.value);

    console.log("📤 Enviando dados:", { serie_id, anoLetivo_id, carga_horaria, disciplinas });

    if (!serie_id || !anoLetivo_id || !carga_horaria || disciplinas.length === 0) {
      const div = document.createElement("div");
      div.className = "alert alert-danger mt-3";
      div.textContent = "Todos os campos são obrigatórios.";
      alertContainer.appendChild(div);
      form.classList.add("was-validated");
      return;
    }

    const data = { serie_id, anoLetivo_id, carga_horaria, disciplinas };

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const result = await res.json();
      const div = document.createElement('div');
      div.className = `alert alert-${res.ok && result.ok ? 'success' : 'danger'} mt-3`;

      if (res.ok && result.ok) {
        div.textContent = result.msg || 'Grade cadastrada com sucesso!';
        alertContainer.appendChild(div);

        // Renderizar nova grade na tabela (se necessário)
        if (result.novaGrade && result.novaGrade.id_grade) {
          const grade = result.novaGrade;
          const tbody = document.querySelector('#gradesTable tbody');
          if (tbody) {
            const tr = document.createElement('tr');
            tr.innerHTML = `
              <td>${grade.id_grade}</td>
              <td>${grade.serie_id}</td>
              <td>${grade.anoLetivo_id}</td>
              <td>${grade.carga_horaria}</td>
              <td>
                <span class="badge bg-secondary">${(grade.disciplinas || []).join(', ')}</span>
              </td>
              <td class="text-end">Ações aqui</td>
            `;
            tbody.appendChild(tr);
          }
        }

        form.reset();
        form.classList.remove('was-validated');
      } else {
        div.textContent = result.msg || result.erro || 'Erro ao cadastrar.';
        alertContainer.appendChild(div);
      }
    } catch (err) {
      console.error("Erro no envio:", err);
      const div = document.createElement('div');
      div.className = 'alert alert-danger mt-3';
      div.textContent = 'Erro de comunicação com o servidor.';
      alertContainer.appendChild(div);
    }
  });
});
