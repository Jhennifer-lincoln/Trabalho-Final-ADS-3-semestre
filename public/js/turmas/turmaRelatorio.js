document.getElementById("btnExportPDF").addEventListener("click", () => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.autoTable({ html: "#tabelaRelatorio" });
  doc.save("relatorio_turmas.pdf");
});

document.getElementById("btnExportExcel").addEventListener("click", () => {
  const wb = XLSX.utils.table_to_book(document.getElementById("tabelaRelatorio"));
  XLSX.writeFile(wb, "relatorio_turmas.xlsx");
});
