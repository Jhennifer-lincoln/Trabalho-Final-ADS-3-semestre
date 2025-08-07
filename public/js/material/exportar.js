document.addEventListener("DOMContentLoaded", () => {
  const btnExportarExcel = document.getElementById("btnExportarExcel");
  const btnExportarPDF = document.getElementById("btnExportarPDF");
  const tabela = document.getElementById("tabelaMateriais");

  function getLinhasVisiveis() {
    return Array.from(tabela.querySelectorAll("tbody tr"))
      .filter(tr => tr.style.display !== "none");
  }

  // Exportar para Excel (somente linhas visíveis)
  if (btnExportarExcel && tabela) {
    btnExportarExcel.addEventListener("click", () => {
      const headers = Array.from(tabela.querySelectorAll("thead th")).map(th => th.innerText);
      const body = getLinhasVisiveis().map(tr =>
        Array.from(tr.querySelectorAll("td")).map(td => td.innerText.trim())
      );

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet([headers, ...body]);
      XLSX.utils.book_append_sheet(wb, ws, "Relatório");
      XLSX.writeFile(wb, "RelatorioMateriais.xlsx");
    });
  }

  // Exportar para PDF (somente linhas visíveis)
  if (btnExportarPDF && tabela) {
    btnExportarPDF.addEventListener("click", () => {
      const doc = new jspdf.jsPDF();
      doc.text("Relatório de Materiais", 14, 15);

      const headers = Array.from(tabela.querySelectorAll("thead th")).map(th => th.innerText);
      const body = getLinhasVisiveis().map(tr =>
        Array.from(tr.querySelectorAll("td")).map(td => td.innerText.trim())
      );

      doc.autoTable({
        head: [headers],
        body: body,
        startY: 25,
        styles: { fontSize: 10 },
        headStyles: { fillColor: [52, 152, 219] }
      });

      doc.save("RelatorioMateriais.pdf");
    });
  }
});
