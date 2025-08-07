document.addEventListener('DOMContentLoaded', () => {
  const modalListagem = new bootstrap.Modal(document.getElementById('modalListagem'));
  const modalConfirmar = new bootstrap.Modal(document.getElementById('modalConfirmarExclusao'));
  const modalTitulo = document.getElementById('modalTitulo');
  const modalCorpo = document.getElementById('modalCorpo');
  const mensagemExclusao = document.getElementById('mensagemExclusao');
  const erroExclusao = document.getElementById('erroExclusao');
  let idParaExcluir = null;

  function montarHtmlLista(rota, data) {
    if (!data || data.length === 0) {
      return `<p>Nenhum dado encontrado para ${rota}.</p>`;
    }

    let html = '';

    if (rota === 'atividades') {
      html = `
        <table class="table table-striped">
          <thead>
            <tr>
              <th>Título</th>
              <th>Descrição</th>
            </tr>
          </thead>
          <tbody>
      `;

      data.forEach(item => {
        html += `
          <tr>
            <td>${item.Titulo}</td>
            <td>${item.Descricao || ''}</td>
          </tr>
        `;
      });

      html += '</tbody></table>';

    } else if (rota === 'horarios') {
      html = `
        <table class="table table-striped">
          <thead>
            <tr>
              <th>Dia da Semana</th>
              <th>Horário Início</th>
              <th>Horário Fim</th>
            </tr>
          </thead>
          <tbody>
      `;
      data.forEach(item => {
        html += `
          <tr>
            <td>${item.Dia_semana}</td>
            <td>${item.Hora_inicio}</td>
            <td>${item.Hora_fim}</td>
          </tr>
        `;
      });
      html += '</tbody></table>';

    } else if (rota === 'notas') {
      html = `
        <table class="table table-bordered">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Valor</th>
            </tr>
          </thead>
          <tbody>
      `;
      data.forEach(item => {
        html += `
          <tr>
            <td>${item.NomeAluno}</td>
            <td>${item.Valor}</td>
          </tr>
        `;
      });
      html += '</tbody></table>';

    } else if (rota === 'professores') {
      html = `
        <table class="table table-bordered">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Email</th>
            </tr>
          </thead>
          <tbody>
      `;
      data.forEach(item => {
        html += `
          <tr>
            <td>${item.Nome}</td>
            <td>${item.email}</td>
          </tr>
        `;
      });
      html += '</tbody></table>';

    } else if (rota === 'turmaDisciplinas') {
      html = `
        <table class="table table-bordered">
          <thead>
            <tr>
              <th>Turma</th>
              <th>Série</th>
              <th>Sala</th>
            </tr>
          </thead>
          <tbody>
      `;
      data.forEach(item => {
        html += `
          <tr>
            <td>${item.NomeTurma}</td>
            <td>${item.NomeSerie}</td>
            <td>${item.NomeSala}</td>
          </tr>
        `;
      });
      html += '</tbody></table>';
    } else {
      html = `<p>Rota ${rota} não reconhecida.</p>`;
    }

    return html;
  }

  function carregarModal(titulo, rota, id) {
    modalTitulo.textContent = titulo;
    modalCorpo.innerHTML = 'Carregando...';
    modalListagem.show();

    fetch(`/colaborador/disciplina/${rota}/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Erro na resposta do servidor');
        return res.json();
      })
      .then(data => {
        if (data.error) {
          modalCorpo.innerHTML = `<div class="alert alert-danger">${data.error}</div>`;
          return;
        }
        modalCorpo.innerHTML = montarHtmlLista(rota, data);
      })
      .catch(() => {
        modalCorpo.innerHTML = '<div class="alert alert-danger">Erro ao carregar informações.</div>';
      });
  }

  document.querySelectorAll('.btn-atividade').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      carregarModal('Atividades da Disciplina', 'atividades', id);
    });
  });

  document.querySelectorAll('.btn-horario').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      carregarModal('Horários da Disciplina', 'horarios', id);
    });
  });

  document.querySelectorAll('.btn-nota').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      carregarModal('Notas da Disciplina', 'notas', id);
    });
  });

  document.querySelectorAll('.btn-professor').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      carregarModal('Professores da Disciplina', 'professores', id);
    });
  });

  document.querySelectorAll('.btn-turma-disciplina').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      carregarModal('Turmas da Disciplina', 'turmaDisciplinas', id);
    });
  });

  document.querySelectorAll('.btn-excluir').forEach(btn => {
    btn.addEventListener('click', () => {
      idParaExcluir = btn.getAttribute('data-id');
      const nomeDisciplina = btn.getAttribute('data-nome');
      mensagemExclusao.textContent = `Deseja realmente excluir a disciplina "${nomeDisciplina}"?`;
      erroExclusao.classList.add('d-none');
      erroExclusao.textContent = '';
      modalConfirmar.show();
    });
  });

  const btnConfirmar = document.getElementById('btnConfirmarExclusao');
  btnConfirmar.addEventListener('click', () => {
    fetch(`/colaborador/excluirDisciplina/${idParaExcluir}`, {
        method: 'DELETE'
    })
    .then(async res => {
        // Tenta pegar JSON se houver, senão cria objeto padrão
        let data = {};
        try {
        data = await res.json();
        } catch {
        data = {};
        }

        if (res.ok && data.ok) {
        modalConfirmar.hide();
        location.reload();
        } else {
        erroExclusao.textContent = data.erro || 'Erro ao excluir disciplina.';
        erroExclusao.classList.remove('d-none');
        }
    })
    .catch(() => {
        erroExclusao.textContent = 'Erro de comunicação com o servidor.';
        erroExclusao.classList.remove('d-none');
    });
  });


});
