document.addEventListener('DOMContentLoaded', () => {
  const modalListagem = new bootstrap.Modal(document.getElementById('modalListagem'));
  const modalConfirmar = new bootstrap.Modal(document.getElementById('modalConfirmarExclusao'));
  const modalTitulo = document.getElementById('modalTitulo');
  const modalCorpo = document.getElementById('modalCorpo');
  const mensagemExclusao = document.getElementById('mensagemExclusao');
  const erroExclusao = document.getElementById('erroExclusao');
  const btnConfirmar = document.getElementById('btnConfirmarExclusao');
  let idParaExcluir = null;

  function montarHtmlLista(rota, data) {
    if (!data || data.length === 0) {
      return `<p class="text-center">Nenhum dado encontrado.</p>`;
    }

    let html = '<table class="table table-striped table-bordered"><thead><tr>';
    const colunas = Object.keys(data[0]).filter(col => !(rota === 'matriculas' && col.toLowerCase() === 'id'));

    colunas.forEach(col => html += `<th>${col}</th>`);
    html += '</tr></thead><tbody>';

    data.forEach(item => {
      html += '<tr>';
      colunas.forEach(col => html += `<td>${item[col]}</td>`);
      html += '</tr>';
    });

    html += '</tbody></table>';
    return html;
  }


  function carregarModal(titulo, rota, id) {
    modalTitulo.textContent = titulo;
    modalCorpo.innerHTML = '<div class="text-center">Carregando...</div>';
    modalListagem.show();

    fetch(`/colaborador/serie/${rota}/${id}`)
      .then(res => {
        if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
        return res.json();
      })
      .then(data => {
        modalCorpo.innerHTML = montarHtmlLista(rota, data);
      })
      .catch(error => {
        modalCorpo.innerHTML = `
          <div class="alert alert-danger" role="alert">
            Erro ao carregar dados: ${error.message}
          </div>
        `;
      });
  }

  document.querySelectorAll('.btn-grade').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      carregarModal('Grade Curricular', 'grade', id);
    });
  });

  document.querySelectorAll('.btn-matriculas').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      carregarModal('Matrículas', 'matriculas', id);
    });
  });

  document.querySelectorAll('.btn-turmas').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      carregarModal('Turmas', 'turmas', id);
    });
  });

  document.querySelectorAll('.btn-excluir').forEach(btn => {
    btn.addEventListener('click', () => {
      idParaExcluir = btn.dataset.id;
      const nome = btn.dataset.nome;
      mensagemExclusao.textContent = `Confirma a exclusão da série "${nome}"?`;
      erroExclusao.classList.add('d-none');
      erroExclusao.textContent = '';
      modalConfirmar.show();
    });
  });

  btnConfirmar.addEventListener('click', () => {
    if (!idParaExcluir) return;

    fetch(`/colaborador/excluirSerie/${idParaExcluir}`, {
      method: 'DELETE'
    })
      .then(res => res.json())
      .then(data => {
        if (data.ok) {
          modalConfirmar.hide();
          location.reload();
        } else {
          erroExclusao.textContent = data.msg || 'Erro ao excluir.';
          erroExclusao.classList.remove('d-none');
        }
      })
      .catch(() => {
        erroExclusao.textContent = 'Erro ao tentar excluir série.';
        erroExclusao.classList.remove('d-none');
      });
  });
});
