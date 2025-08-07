document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("form-associar");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const professorId = document.getElementById("professor_id").value;
        const selectedOptions = document.querySelectorAll("select[name='disciplinas'] option:checked");
        const disciplinasSelecionadas = Array.from(selectedOptions).map(opt => opt.value);

        if (!professorId || disciplinasSelecionadas.length === 0) {
            alert("Selecione o professor e pelo menos uma disciplina!");
            return;
        }

        const obj = {
            professor_id: professorId,
            disciplinas: disciplinasSelecionadas
        };

        try {
            const response = await fetch('/colaborador/adicionarDisciplinasPro', {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(obj)
            });

            const res = await response.json();
            if (res.ok) {
                alert("Associação realizada com sucesso!");
                form.reset();
            } else {
                alert("Erro ao associar: " + res.msg);
            }
        } catch (err) {
            console.error("Erro:", err);
            alert("Erro no envio.");
        }
    });
});
