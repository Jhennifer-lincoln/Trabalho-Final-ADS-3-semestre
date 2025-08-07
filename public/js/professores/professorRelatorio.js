document.addEventListener("DOMContentLoaded", () => {
  const btnPDF = document.getElementById("btnExportPDF");
  const btnExcel = document.getElementById("btnExportExcel");

  if (btnPDF) {
    btnPDF.addEventListener("click", () => {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();
      doc.autoTable({ html: "#tabelaRelatorio" });
      doc.save("relatorio_professores.pdf");
    });
  }

  if (btnExcel) {
    btnExcel.addEventListener("click", () => {
      const wb = XLSX.utils.table_to_book(document.getElementById("tabelaRelatorio"));
      XLSX.writeFile(wb, "relatorio_professores.xlsx");
    });
  }
});
