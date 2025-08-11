import React from "react";
import { jsPDF } from "jspdf";  // Import jsPDF for PDF generation

const ExportPDF = ({ transactions }) => {
  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "normal");

    // Add title to the PDF
    doc.text("Transactions List", 20, 20);  // Title at x=20, y=20

    let y = 30;  // Starting y position for the first transaction
    transactions.forEach((transaction) => {
      doc.text(
        `${transaction.title} - $${transaction.amount} (${transaction.type})`, 
        20, 
        y
      );
      y += 10;  // Move down for the next transaction
    });

    // Save PDF
    doc.save("transactions.pdf");
  };

  return (
    <div>
      {/* PDF Export Button */}
      <button onClick={handleExportPDF}>Export to PDF</button>
    </div>
  );
};

export default ExportPDF;
