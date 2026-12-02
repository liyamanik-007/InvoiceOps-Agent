
try {
  const input = typeof query === "string"
    ? JSON.parse(query)
    : query;

  const batch = $("Prepare Batch Data").first().json;

  const sourceInvoices = batch.invoices;
  const purchaseOrders = batch.purchase_orders;
  const extracted = input.invoices;

  if (!Array.isArray(extracted)) {
    throw new Error("Expected an invoices array");
  }

  const required = [
    "vendor", "invoice_number", "invoice_date",
    "po_number", "item", "quantity",
    "unit_price", "line_total",
    "invoice_total", "currency"
  ];

  const numericFields = [
    "quantity", "unit_price",
    "line_total", "invoice_total"
  ];

  const normalize = value =>
    String(value ?? "").trim().toLowerCase();

  const missing = value =>
    value === null ||
    value === undefined ||
    String(value).trim() === "";

  const money = value =>
    Math.round(Number(value) * 100);

  const counts = {};

  for (const inv of extracted) {
    const key = normalize(inv.vendor) + "|" +
      normalize(inv.invoice_number);

    counts[key] = (counts[key] || 0) + 1;
  }

  const results = [];

  for (const source of sourceInvoices) {
    const matches = extracted.filter(
      x => x.document_id === source.document_id
    );

    const inv = matches[0];
    const issues = [];
    let retry = false;

    if (matches.length !== 1) {
      results.push({
        document_id: source.document_id,
        status: "EXCEPTION",
        retry_required: true,
        reasons: ["Missing or ambiguous extracted record"]
      });
      continue;
    }

    function flag(code, detail, recoverable = false) {
      issues.push({ code, detail });
      if (recoverable) retry = true;
    }

    if (!source.text.trim()) {
      flag("EMPTY_DOCUMENT", "No readable invoice text");
    }

    for (const field of required) {
      if (missing(inv[field])) {
        flag("MISSING_FIELD", field, true);
        continue;
      }

      const evidence = inv.evidence?.[field];

      if (
        typeof evidence !== "string" ||
        !evidence.trim() ||
        !source.text.includes(evidence)
      ) {
        flag("INVALID_EVIDENCE", field, true);
      } else if (
        !normalize(evidence).includes(normalize(inv[field]))
      ) {
        flag("EVIDENCE_VALUE_MISMATCH", field, true);
      }
    }

    for (const field of numericFields) {
      if (
        missing(inv[field]) ||
        !Number.isFinite(Number(inv[field])) ||
        Number(inv[field]) < 0
      ) {
        flag("INVALID_NUMBER", field, true);
      }
    }

    const key = normalize(inv.vendor) + "|" +
      normalize(inv.invoice_number);

    if (!missing(inv.invoice_number) && counts[key] > 1) {
      flag("DUPLICATE_INVOICE", inv.invoice_number);
    }

    const poMatches = purchaseOrders.filter(
      p => normalize(p.po_number) === normalize(inv.po_number)
    );

    const po = poMatches.length === 1
      ? poMatches[0]
      : null;

    if (!po) {
      flag(
        poMatches.length > 1 ? "AMBIGUOUS_PO" : "PO_NOT_FOUND",
        inv.po_number
      );
    } else {
      if (normalize(inv.vendor) !== normalize(po.vendor)) {
        flag("VENDOR_MISMATCH", `PO vendor: ${po.vendor}`);
      }

      if (normalize(inv.item) !== normalize(po.item)) {
        flag("ITEM_MISMATCH", `PO item: ${po.item}`);
      }

      if (Number(inv.quantity) !== Number(po.quantity)) {
        flag("QUANTITY_MISMATCH",
          `Invoice: ${inv.quantity}; PO: ${po.quantity}`);
      }

      if (money(inv.unit_price) !== money(po.unit_price)) {
        flag("PRICE_MISMATCH",
          `Invoice: ${inv.unit_price}; PO: ${po.unit_price}`);
      }

      if (money(inv.invoice_total) !== money(po.total)) {
        flag("PO_TOTAL_MISMATCH",
          `Invoice: ${inv.invoice_total}; PO: ${po.total}`);
      }

      if (normalize(inv.currency) !== normalize(po.currency)) {
        flag("CURRENCY_MISMATCH", `PO currency: ${po.currency}`);
      }
    }

    const calculatedTotal = Math.round(
      Number(inv.quantity) * Number(inv.unit_price) * 100
    );

    if (calculatedTotal !== money(inv.line_total)) {
      flag("LINE_TOTAL_ERROR", "Quantity × price differs from line total");
    }

    if (money(inv.line_total) !== money(inv.invoice_total)) {
      flag("INVOICE_TOTAL_ERROR", "Line total differs from invoice total");
    }

    results.push({
      ...inv,
      status: issues.length === 0
        ? "RECONCILED"
        : "EXCEPTION",
      retry_required: retry,
      reasons: issues,
      matched_po: po,
      calculated_total: calculatedTotal / 100
    });
  }

  return JSON.stringify({
    success: true,
    retry_required: results.some(r => r.retry_required),
    invoice_count: results.length,
    reconciled_count: results.filter(
      r => r.status === "RECONCILED"
    ).length,
    exception_count: results.filter(
      r => r.status === "EXCEPTION"
    ).length,
    results
  });

} catch (error) {
  return JSON.stringify({
    success: false,
    error: error.message
  });
}
