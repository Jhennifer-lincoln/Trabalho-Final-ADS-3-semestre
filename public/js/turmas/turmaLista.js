document.addEventListener('DOMContentLoaded', () => {
  const modalListagem = new bootstrap.Modal(document.getElementById('modalListagem'));
  const modalConfirmar = new bootstrap.Modal(document.getElementById('modalConfirmarExclusao'));
  const modalTitulo = document.getElementById('modalTitulo');
  const modalCorpo = document.getElementById('modalCorpo');
  const mensagemExclusao = document.getElementById('mensagemExclusao');
  const erroExclusao = document.getElementById('erroExclusao');
  let idParaExcluir = null;

  function montarHtmlLista(rota, data) {
    console.log('Dados recebidos para rota', rota, data);
    if (!data || data.length === 0) {
        return `<p>Nenhum dado encontrado para ${rota}.</p>`;
    }

    let html = '';

    if (rota === 'atividade') {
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
                <th>Horário</th>
                <th>Disciplina</th>
            </tr>
            </thead>
            <tbody>
        `;
        data.forEach(item => {
            html += `
            <tr>
                <td>${item.Dia_semana}</td>
                <td>${item.Hora_inicio} às ${item.Hora_fim}</td>
                <td>${item.disciplina_nome}</td>
            </tr>
            `;
        });
        html += '</tbody></table>';

    } else if (rota === 'matriculas') {
        html = `
        <table class="table table-bordered">
            <thead>
            <tr>
                <th>Aluno</th>
                <th>Série</th>
                <th>Sala</th>
                <th>Ano Letivo</th>
                <th>Data de Matrícula</th>
            </tr>
            </thead>
            <tbody>
        `;
        data.forEach(item => {
            html += `
            <tr>
                <td>${item.nome_aluno}</td>
                <td>${item.nome_serie}</td>
                <td>${item.nome_sala}</td>
                <td>${item.ano_letivo}</td>
                <td>${new Date(item.Data_matricula).toLocaleDateString('pt-BR')}</td>
            </tr>
            `;
        });
        html += '</tbody></table>';

    } else if (rota === 'disciplinas') {
        html = `
        <table class="table table-bordered">
            <thead>
            <tr>
                <th>Nome</th>
                <th>Carga Horária</th>
                <th>Descrição</th>
            </tr>
            </thead>
            <tbody>
        `;
        data.forEach(item => {
        html += `
        <tr>
            <td>${item.nome_disciplina}</td>
            <td>${item.Carga_Horaria}</td>
            <td>${item.Descricao}</td>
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

    fetch(`/colaborador/turma/${rota}/${id}`)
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
      carregarModal('Atividades da Turma', 'atividade', id);
    });
  });

  document.querySelectorAll('.btn-horario').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      carregarModal('Horários da Turma', 'horarios', id);
    });
  });

  document.querySelectorAll('.btn-matricula').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      carregarModal('Matrículas da Turma', 'matriculas', id);
    });
  });

  document.querySelectorAll('.btn-turma-disciplina').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      carregarModal('Disciplinas da Turma', 'disciplinas', id);
    });
  });

  document.querySelectorAll('.btn-excluir').forEach(btn => {
    btn.addEventListener('click', () => {
      idParaExcluir = btn.dataset.id;
      const nome = btn.dataset.nome;
      mensagemExclusao.textContent = `Deseja realmente excluir a turma "${nome}"?`;
      erroExclusao.classList.add('d-none');
      erroExclusao.textContent = '';
      modalConfirmar.show();
    });
  });

  const btnConfirmar = document.getElementById('btnConfirmarExclusao');
    btnConfirmar.addEventListener('click', () => {
    fetch(`/colaborador/excluirTurma/${idParaExcluir}`, {
        method: 'DELETE'
    })
        .then(res => res.json())
        .then(data => {
        if (data.ok) {
            location.reload();
        } else {
            erroExclusao.textContent = data.msg || 'Erro ao excluir turma.';
            erroExclusao.classList.remove('d-none');
        }
        })
        .catch(() => {
        erroExclusao.textContent = 'Erro de comunicação com o servidor.';
        erroExclusao.classList.remove('d-none');
        });
    });

});
