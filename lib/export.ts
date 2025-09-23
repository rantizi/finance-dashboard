export function exportToCSV<T>(data: T[], filename: string) {
  if (!data || data.length === 0) {
    console.warn("No data to export");
    return;
  }

  // Convert objects to plain objects with string values
  const plainData = data.map(item => {
    if (typeof item === 'object' && item !== null) {
      const obj: Record<string, string> = {};
      for (const key in item) {
        if (Object.prototype.hasOwnProperty.call(item, key)) {
          const value = (item as Record<string, unknown>)[key];
          obj[key] = value === null || value === undefined ? '' : String(value);
        }
      }
      return obj;
    }
    return { value: String(item) };
  });

  // Create CSV content
  const headers = Object.keys(plainData[0]).join(",");
  const rows = plainData.map(obj => 
    Object.values(obj).map(value => 
      typeof value === "string" ? '"' + value.replace(/"/g, '""') + '"' : value
    ).join(",")
  );
  
  const csvContent = [headers, ...rows].join("\n");
  
  // Create download link
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename + ".csv");
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToPDF<T extends Record<string, string | number | boolean | null | undefined>>(data: T[], filename: string, title: string) {
  // In a real implementation, you would use a library like jsPDF
  // For now, we'll simulate the export by converting to CSV format
  console.log("Exporting to PDF:", { data, filename, title });
  
  // Convert objects to plain objects with string values
  const plainData = data.map(item => {
    if (typeof item === 'object' && item !== null) {
      const obj: Record<string, string> = {};
      for (const key in item) {
        if (Object.prototype.hasOwnProperty.call(item, key)) {
          const value = (item as Record<string, unknown>)[key];
          obj[key] = value === null || value === undefined ? '' : String(value);
        }
      }
      return obj;
    }
    return { value: String(item) };
  });

  // Create a simple text representation
  const headers = Object.keys(plainData[0]).join(",");
  const rows = plainData.map(obj => Object.values(obj).join(","));
  const content = title + "\n\n" + [headers, ...rows].join("\n");
  
  // Create download link
  const blob = new Blob([content], { type: "text/plain;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename + ".txt");
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}