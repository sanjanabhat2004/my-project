import React from "react";
import { CSVLink } from "react-csv";  // Import CSVLink from react-csv

const ExportCSV = ({ transactions }) => {
  // Prepare transactions for CSV export
  const csvData = transactions.map((transaction) => ({
    Title: transaction.title,
    Amount: transaction.amount,
    Type: transaction.type,
    Date: new Date(transaction.id).toLocaleDateString(),  // Format date
  }));

  return (
    <div>
      {/* CSV Export Button */}
      <CSVLink data={csvData} filename="transactions.csv">
        <button>Export to CSV</button>
      </CSVLink>
    </div>
  );
};

export default ExportCSV;
