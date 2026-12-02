# InvoiceOps Agent | TwoStep Labs

Agentic AI-powered invoice-to-purchase-order reconciliation and exception processing. Built with n8n Cloud, Google Gemini 3.5 Flash Lite and JavaScript.

## Problem statement
Manual invoice reconciliation is repetitive and error-prone. InvoiceOps extracts invoice fields with source evidence, checks them against purchase orders, detects discrepancies and generates reports for human review.

## Features
- Multiple text-based PDF invoices and one purchase-order CSV per batch.
- AI extraction with evidence and tool calling.
- Deterministic validation of required fields, vendor, item, quantity, unit price, currency and totals.
- Duplicate detection within a batch using vendor and invoice number.
- Separate reconciled register and exception report CSVs.
- Human approval or rejection of the register.

## Architecture
```mermaid
flowchart TD
 A[Form upload] --> B[Separate files and route]
 B --> C[Extract PDF text]
 B --> D[Parse PO CSV]
 C --> E[Merge and prepare batch]
 D --> E
 E --> F[AI Agent]
 G[Gemini 3.5 Flash Lite] -.- F
 F <--> H[JavaScript reconciliation tool]
 F --> I[Validate structured results]
 I --> J[Route results]
 J --> K[Reconciled CSV]
 J --> L[Exception CSV]
 I --> M[Human review]
 M --> N{Approve?}
 N -->|Yes| O[Approval confirmation]
 N -->|No| P[Rejection confirmation]
```

[Architecture diagram (PDF)](InvoiceOps_Architecture.pdf) · [Final project report (PDF)](InvoiceOps_Final_Report_Revised.pdf)

## Getting started
1. Open a compatible n8n workspace.
2. Import [InvoiceOps_Final_v2.json](InvoiceOps_Final_v2.json). This is the final export; older exports under `source/` are backups.
3. Configure your own Gemini API credential in n8n and select Gemini 3.5 Flash Lite (or an available compatible model). Never commit API keys.
4. Execute the workflow in test mode and open the form.
5. Upload `test_data/initial/INV-001.pdf`, `INV-002.pdf` and `purchase_orders.csv` from the same folder.
6. Review the reconciliation summary and select Approve Register or Reject Register.
7. Download both CSV reports from the Binary output of the corresponding CSV generation nodes in the execution.

PO CSV schema: `po_number,vendor,item,quantity,unit_price,total,currency`.

For extended testing, use the eight PDFs and `purchase_orders_extended.csv` under `test_data/InvoiceOps_Extended_Test/`. The expected-results CSV is an answer key, not a PO input.

## Evaluation
| Dataset | Documents | Reconciled | Exceptions | Correct classifications |
|---|---:|---:|---:|---:|
| Initial | 2 | 1 | 1 | 2/2 |
| Extended | 8 | 1 | 7 | 8/8 |
| Total | 10 | 2 | 8 | 10/10 |

Observed classification accuracy: **100% on the ten synthetic test documents**. Exception detection: 8/8. Clean-invoice inclusion: 2/2. These results do not establish real-world accuracy.

Test coverage includes correct invoices, quantity mismatch, price mismatch, duplicate invoices, missing PO, missing invoice date and incorrect invoice total. Actual CSV outputs are in [`results/`](results/).

## Guardrails and limitations
- Invoice text is treated as data, not instructions. Evidence snippets are checked against source text.
- JavaScript performs financial checks; downstream code validates the agent response and document IDs.
- Re-extraction is instructed to occur at most once, but the retry cap is prompt-based rather than independently enforced.
- Human review is included; CSVs are generated separately before approval, not access-gated by it.
- Current scope: single-line, text-based invoices without taxes, discounts or OCR. Duplicate detection is batch-local.
- API limits, model variability, malformed files, strict PO schema validation, empty output branches and rejection-path testing require further reliability work.
- No payments or accounting-system updates are performed.

## Repository contents
| Path | Purpose |
|---|---|
| `InvoiceOps_Final_v2.json` | Final n8n workflow export |
| `source/` | JavaScript, agent prompt and older workflow backups |
| `test_data/` | Synthetic invoices and purchase orders |
| `results/` | Initial and extended evaluation outputs |
| `InvoiceOps_Architecture.pdf` | Architecture diagram |
| `InvoiceOps_Final_Report_Revised.pdf` | Project report |

## Screenshots
![Successful workflow](Successful_workflow.png)

![Approval confirmation](approval_confirmation.png)

## Demo video
The complete end-to-end screen recording is available in the Google Drive submission shared with the instructor. The video is intentionally excluded from GitHub.

## Team: TwoStep Labs
| Member | Role |
|---|---|
| Liya M | System Development & AI Integration |
| Dhashami J | Testing & Performance Evaluation |
| Ruthvik V | System Architecture & Guardrails |
| C Harikrishna | System Validation & Deployment |

## Future scope
OCR, multi-line invoices, taxes and discounts, persistent duplicate detection, stricter schema validation, enforced retry limits and accounting integration.

Academic prototype for the Agentic AI course.
