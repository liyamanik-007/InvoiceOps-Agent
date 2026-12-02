
const invoices = [];
const purchaseOrders = [];

for (const item of $input.all()) {
  const data = item.json;

  if (typeof data.text === "string") {
    invoices.push({
      document_id: `DOC-${invoices.length + 1}`,
      text: data.text.trim()
    });
  } else if (data.po_number) {
    purchaseOrders.push({
      po_number: data.po_number,
      vendor: data.vendor,
      item: data.item,
      quantity: Number(data.quantity),
      unit_price: Number(data.unit_price),
      total: Number(data.total),
      currency: data.currency
    });
  } else {
    throw new Error("Unrecognized input record");
  }
}

return [{
  json: {
    project: "InvoiceOps Agent",
    invoice_count: invoices.length,
    po_count: purchaseOrders.length,
    invoices: invoices,
    purchase_orders: purchaseOrders
  }
}];
