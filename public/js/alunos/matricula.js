document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("btn-cadastrar").addEventListener("click", function (event) {
    event.preventDefault();
    cadastrar();
  });

  function  limparValidacao() {
    document.querySelectorAll(".form-control").forEach(el => el.style.borderColor = "#ced4da");
    document.getElementById("alertaErro").classList.add("d-none");
    document.getElementById("alertaErro").innerText = "";
  }

  function destacarCampos(campos) {
    campos.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.borderColor = "red";
    });
  }

  function mostrarErro(msg) {
    const alerta = document.getElementById("alertaErro");
    alerta.innerText = msg;
    alerta.classList.remove("d-none");
  }

  async function cadastrar() {
    limparValidacao();

    const inputAluno      = document.getElementById("aluno");
    const inputSerie      = document.getElementById("serie");
    const inputTurma      = document.getElementById("turma");
    const inputSala       = document.getElementById("sala");
    const inputAnoLetivo  = document.getElementById("anoLetivo");
    const inputDataMat    = document.getElementById("data_matricula");

    const campos  = [inputAluno, inputSerie, inputTurma, inputSala, inputAnoLetivo, inputDataMat];
    const nomes   = ["aluno","serie","turma","sala","anoLetivo","data_matricula"];

    // validação simples
    let invalidos = campos
      .map((el,i) => (!el.value.trim() ? nomes[i] : null))
      .filter(x => x);

    if (invalidos.length) {
      destacarCampos(invalidos);
      return mostrarErro("Preencha corretamente os campos indicados!");
    }

    const dados = {
      aluno_id:     inputAluno.value,
      serie_id:     inputSerie.value,
      turma_id:     inputTurma.value,
      sala_id:      inputSala.value,
      anoLetivo_id: inputAnoLetivo.value,
      data_matricula: inputDataMat.value
    };

    try {
      const res = await fetch("/colaborador/efetuarMatricula", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados)
      });
      const json = await res.json();

      if (json.ok) {
        // redireciona ou limpa form
      limparValidacao();
      } else {
        destacarCampos(["aluno","turma","anoLetivo"]); // ou apenas os relevantes
        mostrarErro(json.msg);
      }
    } catch (e) {
      console.error(e);
      mostrarErro("Não foi possível conectar ao servidor.");
    }
  }
});
