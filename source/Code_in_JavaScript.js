
const output = [];

for (const [index, item] of $input.all().entries()) {
  const files = item.binary || {};

  for (const [key, file] of Object.entries(files)) {
    const fileType = key.startsWith("invoices")
      ? "invoice"
      : key === "purchase_orders"
      ? "purchase_order"
      : "unknown";

    output.push({
      json: {
        fileName: file.fileName,
        fileType: fileType,
        originalField: key
      },
      binary: {
        data: file
      },
      pairedItem: {
        item: index
      }
    });
  }
}

return output;
