document.addEventListener("DOMContentLoaded", () => {
  const modalListagem = new bootstrap.Modal(document.getElementById("modalListagem"));
  const modalExclusao = new bootstrap.Modal(document.getElementById("modalConfirmarExclusao"));
  const titulo = document.getElementById("modalTitulo");
  const corpo = document.getElementById("modalCorpo");
  const btnConfirmar = document.getElementById("btnConfirmarExclusao");
  const mensagem = document.getElementById("mensagemExclusao");
  const erro = document.getElementById("erroExclusao");

  let idSelecionado = null;

  document.querySelectorAll(".btn-entrega").forEach(botao => {
    botao.addEventListener("click", () => {
      const id = botao.dataset.id;
      const nome = botao.dataset.nome;
      abrirListagem(`/colaborador/aluno/${id}/entregas`, `Entregas de ${nome}`, 'entregas');
    });
  });

  document.querySelectorAll(".btn-matricula").forEach(botao => {
    botao.addEventListener("click", () => {
      const id = botao.dataset.id;
      const nome = botao.dataset.nome;
      abrirListagem(`/colaborador/aluno/${id}/matriculas`, `Matrículas de ${nome}`, 'matriculas');
    });
  });

  document.querySelectorAll(".btn-mensalidade").forEach(botao => {
    botao.addEventListener("click", () => {
      const id = botao.dataset.id;
      const nome = botao.dataset.nome;
      abrirListagem(`/colaborador/aluno/${id}/mensalidades`, `Mensalidades de ${nome}`, 'mensalidades');
    });
  });

  document.querySelectorAll(".btn-nota").forEach(botao => {
    botao.addEventListener("click", () => {
      const id = botao.dataset.id;
      const nome = botao.dataset.nome;
      abrirListagem(`/colaborador/aluno/${id}/notas`, `Notas de ${nome}`, 'notas');
    });
  });

  document.querySelectorAll(".btn-excluir").forEach(botao => {
    botao.addEventListener("click", () => {
      idSelecionado = botao.dataset.id;
      const nome = botao.dataset.nome;
      mensagem.textContent = `Deseja realmente excluir o aluno "${nome}"?`;
      erro.classList.add("d-none");
      erro.textContent = "";
      modalExclusao.show();
    });
  });

  btnConfirmar.addEventListener("click", async () => {
    if (!idSelecionado) return;
    try {
      const resposta = await fetch(`/colaborador/excluirAluno/${idSelecionado}`, {
        method: "DELETE"
      });

      const resultado = await resposta.json();

      if (resposta.ok && resultado.sucesso) {
        location.reload();
      } else {
        erro.textContent = resultado.mensagem || "Não foi possível excluir o aluno.";
        erro.classList.remove("d-none");
      }
    } catch (err) {
      erro.textContent = "Erro ao se conectar com o servidor.";
      erro.classList.remove("d-none");
    }
  });

  function abrirListagem(url, tituloTexto, tipo) {
    titulo.textContent = tituloTexto;
    corpo.innerHTML = "<p class='text-center'>Carregando...</p>";
    modalListagem.show();

    fetch(url)
      .then(res => res.json())
      .then(dados => {
        corpo.innerHTML = montarTabela(tipo, dados);
      })
      .catch(() => {
        corpo.innerHTML = "<div class='alert alert-danger'>Erro ao carregar os dados.</div>";
      });
  }

  function montarTabela(tipo, dados) {
    if (!Array.isArray(dados) || dados.length === 0) {
      return "<p class='text-center'>Nenhum dado encontrado.</p>";
    }

    let html = "<table class='table table-bordered'><thead><tr>";

    if (tipo === 'entregas') {
      html += "<th>Atividade</th><th>Arquivo</th><th>Data</th><th>Nota</th><th>Comentário</th></tr></thead><tbody>";
      dados.forEach(item => {
        html += `<tr>
          <td>${item.Atividade}</td>
          <td><a href="${item.Caminho_arquivo}" target="_blank">Arquivo</a></td>
          <td>${item.Data_entrega}</td>
          <td>${item.Nota ?? ''}</td>
          <td>${item.Comentario ?? ''}</td>
        </tr>`;
      });
    } else if (tipo === 'matriculas') {
      html += "<th>Série</th><th>Turma</th><th>Sala</th><th>Ano</th><th>Data Matrícula</th></tr></thead><tbody>";
      dados.forEach(item => {
        html += `<tr>
          <td>${item.Serie}</td>
          <td>${item.Turma}</td>
          <td>${item.Sala}</td>
          <td>${item.AnoLetivo}</td>
          <td>${item.Data_Matricula}</td>
        </tr>`;
      });
    } else if (tipo === 'mensalidades') {
      html += "<th>Valor</th><th>Data de Pagamento</th><th>Status</th></tr></thead><tbody>";
      dados.forEach(item => {
        html += `<tr>
          <td>${item.Valor}</td>
          <td>${item.Data_Pagamento ?? ''}</td>
          <td>${item.Status ?? ''}</td>
        </tr>`;
      });
    } else if (tipo === 'notas') {
      html += "<th>Valor</th><th>Data Avaliação</th><th>Disciplina</th></tr></thead><tbody>";
      dados.forEach(item => {
        html += `<tr>
          <td>${item.Valor}</td>
          <td>${item.Data_Avaliacao ?? ''}</td>
          <td>${item.Disciplina}</td>
        </tr>`;
      });
    } else {
      return "<p>Tipo de listagem não reconhecido.</p>";
    }

    html += "</tbody></table>";
    return html;
  }
});
