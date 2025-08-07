document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("form-associacao");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        console.log("Formulário submetido!");

        const turmaId = document.getElementById("turma_id").value;
        console.log("Valor turmaId:", turmaId);

        const checkboxes = document.querySelectorAll("input[name='disciplinas']:checked");
        const disciplinasSelecionadas = Array.from(checkboxes).map(cb => cb.value);

        console.log("Disciplinas selecionadas:", disciplinasSelecionadas);

             console.log('TURMA ID:', turmaId); // ADICIONE ESSA LINHA
             console.log('DISCIPLINAS:', disciplinasSelecionadas);
              turmaId = document.getElementById("turma_id").value;
if (!turmaId || turmaId === "") {
    alert("Selecione uma turma!");
    return;
}
        if (!turmaId || disciplinasSelecionadas.length === 0) {
            alert("Selecione a turma e pelo menos uma disciplina!");
            console.log("Validação falhou: turma ou disciplina não selecionada.");
            return;
        }

        const obj = {
            turma_id: turmaId,
            disciplinas: disciplinasSelecionadas
        };

        console.log("Objeto que será enviado ao backend:", obj);

        try {
            const response = await fetch('/colaborador/adicionarDiscTurma', {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(obj)
            });

            console.log("Fetch enviado, aguardando resposta...");

            // Tenta mostrar o que veio na resposta
            let textoResposta = await response.text();
            console.log("Texto bruto da resposta:", textoResposta);

            let res;
            try {
                res = JSON.parse(textoResposta);
            } catch (erroParse) {
                console.error("Erro ao parsear JSON da resposta:", erroParse);
                alert("Erro inesperado na resposta do servidor!");
                return;
            }

            console.log("Objeto JSON da resposta:", res);

            if (res.ok) {
                alert("Associação realizada com sucesso!");
                form.reset();
            } else {
                alert("Erro ao associar: " + res.msg);
            }
        } catch (err) {
            console.error("Erro no fetch:", err);
            alert("Erro no envio.");
        }
    });
});
