document.addEventListener("DOMContentLoaded", () => {
  const excelBtn = document.getElementById("sheetjsexport");
  const pdfBtn = document.getElementById("pdfexport");
  const tabela = document.getElementById("TableToExport");

  // Exportar Excel
  if (excelBtn) {
    excelBtn.addEventListener("click", function () {
      const wb = XLSX.utils.table_to_book(tabela, { sheet: "Notas" });
      XLSX.writeFile(wb, "RelatorioNotas.xlsx");
    });
  }

  // Exportar PDF
  if (pdfBtn) {
    pdfBtn.addEventListener("click", function () {
      const doc = new jspdf.jsPDF();
      doc.text("Relatório de Notas", 14, 15);

      const headers = [];
      tabela.querySelectorAll("thead tr th").forEach(th => {
        headers.push(th.innerText.trim());
      });

      const body = [];
      tabela.querySelectorAll("tbody tr").forEach(tr => {
        const row = [];
        tr.querySelectorAll("td").forEach(td => {
          const input = td.querySelector("input");
          row.push(input ? input.value.trim() : td.innerText.trim());
        });
        body.push(row);
      });

      doc.autoTable({
        head: [headers],
        body: body,
        startY: 25,
        styles: { fontSize: 10 },
        theme: 'grid',
        headStyles: { fillColor: [52, 152, 219] }
      });

      // Estatísticas abaixo da tabela
      let totalAlunos = 0;
      let somaNotas = 0;
      let reprovados = 0;
      let otimos = 0;

      tabela.querySelectorAll("tbody tr").forEach(tr => {
        const notaFinalTd = tr.querySelector(".nota-final strong");
        if (notaFinalTd) {
          const nota = parseFloat(notaFinalTd.textContent.replace(",", "."));
          if (!isNaN(nota)) {
            totalAlunos++;
            somaNotas += nota;
            if (nota < 6) reprovados++;
            if (nota >= 8) otimos++;
          }
        }
      });

      const mediaGeral = totalAlunos > 0 ? (somaNotas / totalAlunos).toFixed(2) : "0.00";
      const porcentagemOtimos = totalAlunos > 0 ? ((otimos / totalAlunos) * 100).toFixed(1) : "0.0";
// Estatísticas formatadas ao final do PDF
let yAtual = doc.lastAutoTable.finalY + 10;
doc.setFontSize(12);
doc.setTextColor(52, 73, 94);
doc.text("Resumo Estatístico", 14, yAtual);
doc.setDrawColor(180);
doc.line(14, yAtual + 2, 200, yAtual + 2); // linha

yAtual += 10;
doc.setFontSize(10);

// Total de alunos
doc.setTextColor(33, 37, 41);
doc.text("• Total de alunos: ", 14, yAtual);
doc.setTextColor(52, 152, 219); // azul
doc.text(`${totalAlunos}`, 60, yAtual);

// Alunos reprovados
yAtual += 6;
doc.setTextColor(33, 37, 41);
doc.text("• Alunos reprovados (nota < 6): ", 14, yAtual);
doc.setTextColor(231, 76, 60); // vermelho
doc.text(`${reprovados}`, 105, yAtual);

// Média geral
yAtual += 6;
doc.setTextColor(33, 37, 41);
doc.text("• Média geral da turma: ", 14, yAtual);
doc.setTextColor(40, 167, 69); // verde
doc.text(`${mediaGeral}`, 90, yAtual);

// Alunos com nota acima de 8
yAtual += 6;
doc.setTextColor(33, 37, 41);
doc.text("• Alunos com nota acima de 8: ", 14, yAtual);
doc.setTextColor(241, 196, 15); // amarelo
doc.text(`${otimos} (${porcentagemOtimos}%)`, 120, yAtual);



      doc.save("RelatorioNotas.pdf");
    });
  }
});
