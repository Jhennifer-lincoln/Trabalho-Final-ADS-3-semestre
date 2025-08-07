document.addEventListener("DOMContentLoaded", () => {
  const formLancarUso = document.getElementById("formLancarUso");

  if (formLancarUso) {
    formLancarUso.addEventListener("submit", async (event) => {
      event.preventDefault();
        function getCookieValue(name) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(';').shift();
}
      const material_id = document.getElementById("usoMaterialId").value;
        const autorizado_por_id = getCookieValue("usuarioLogado");
      const solicitado_por_id = document.getElementById("solicitadoPorId").value;
      const quantidade = document.getElementById("quantidadeUso").value;

      // Log dos valores extraídos do formulário
      console.log("material_id:", material_id);
      console.log("autorizado_por_id:", autorizado_por_id);
      console.log("solicitado_por_id:", solicitado_por_id);
      console.log("quantidade:", quantidade);

      // Log do cookie para ver usuário logado
      const cookies = document.cookie.split(";").map(c => c.trim());
      console.log("Cookies:", cookies);

      // Validação simples
      if (!quantidade || quantidade <= 0) {
        alert("Informe uma quantidade válida para uso.");
        return;
      }
      if (!solicitado_por_id) {
        alert("Selecione o professor solicitante.");
        return;
      }

      const dados = {
        quantidade,
        solicitado_por_id,
        autorizado_por_id,
      };

      console.log("Enviando dados para o backend:", dados);

      try {
        const resposta = await fetch(`/emprestimo/material/${material_id}/uso`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(dados),
        });

        const textoResposta = await resposta.text();
        console.log("Resposta bruta do backend:", textoResposta);

        // Tentar parsear JSON, mas se não der, mostra o texto
        let resultado;
        try {
          resultado = JSON.parse(textoResposta);
        } catch {
          console.warn("Resposta não é JSON:", textoResposta);
          throw new Error("Resposta inesperada do servidor");
        }

        if (!resposta.ok) {
          alert("Erro: " + (resultado.erro || "Falha ao registrar uso."));
          return;
        }

        alert("Uso do material registrado com sucesso!");
        // Fecha modal manualmente:
        const modalLancarUso = bootstrap.Modal.getInstance(document.getElementById("modalLancarUso"));
        modalLancarUso.hide();

        window.location.reload();

      } catch (error) {
        console.error("Erro ao registrar uso:", error);
        alert("Erro ao registrar uso: " + error.message);
      }
    });
  }
});
