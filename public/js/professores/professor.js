document.addEventListener("DOMContentLoaded", function () {
    const definirBtn = document.getElementById("definir-atividade");

    if (definirBtn) {
        definirBtn.addEventListener("click", () => {
            const selected = document.querySelector('input[name="disciplinas"]:checked');
            if (selected) {
                const id_disciplina = selected.value;
                window.location.href = `/professor/cadastrarAtividade?id_disciplina=${id_disciplina}`;
            } else {
                alert("Selecione uma disciplina para definir a atividade.");
            }
        });
    }
});

document.addEventListener('DOMContentLoaded', () => {
    const radios = document.querySelectorAll('input[name="disciplinas"]');
    const inputHidden = document.getElementById('disciplinaSelecionadaInput');

    radios.forEach(radio => {
        radio.addEventListener('change', () => {
            inputHidden.value = radio.value;
        });
    });
});

