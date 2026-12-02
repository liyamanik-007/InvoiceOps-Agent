
const raw = $input.first().json.output;

const clean = typeof raw === "string"
  ? raw.trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
  : raw;

const report = typeof clean === "string"
  ? JSON.parse(clean)
  : clean;

if (!report || report.success !== true) {
  throw new Error("Reconciliation failed");
}

if (!Array.isArray(report.results)) {
  throw new Error("Missing reconciliation results");
}

const batch = $("Prepare Batch Data").first().json;

if (report.results.length !== batch.invoice_count) {
  throw new Error("Invoice count mismatch");
}

const seen = new Set();

return report.results.map(inv => {
  if (!batch.invoices.some(
    doc => doc.document_id === inv.document_id
  )) {
    throw new Error("Unknown document ID");
  }

  if (seen.has(inv.document_id)) {
    throw new Error("Duplicate document ID");
  }

  seen.add(inv.document_id);

  if (!["RECONCILED", "EXCEPTION"].includes(inv.status)) {
    throw new Error("Invalid invoice status");
  }

  if (!Array.isArray(inv.reasons)) {
    throw new Error("Missing exception reasons");
  }

  if (inv.status === "RECONCILED" &&
      inv.reasons.length > 0) {
    throw new Error("Inconsistent reconciliation status");
  }

  if (inv.status === "EXCEPTION" &&
      inv.reasons.length === 0) {
    throw new Error("Exception without reason");
  }

  return {
    json: {
      document_id: inv.document_id,
      invoice_number: inv.invoice_number ?? "",
      invoice_date: inv.invoice_date ?? "",
      vendor: inv.vendor ?? "",
      po_number: inv.po_number ?? "",
      item: inv.item ?? "",
      quantity: inv.quantity ?? "",
      unit_price: inv.unit_price ?? "",
      invoice_total: inv.invoice_total ?? "",
      po_quantity: inv.matched_po?.quantity ?? "",
      po_total: inv.matched_po?.total ?? "",
      currency: inv.currency ?? "",
      status: inv.status,
      exception_codes: inv.reasons.map(
        r => r.code ?? "UNKNOWN"
      ).join("; "),
      exception_details: inv.reasons.map(
        r => r.detail ?? String(r)
      ).join("; "),
      evidence: JSON.stringify(inv.evidence ?? {})
    }
  };
});
