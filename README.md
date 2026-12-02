# InvoiceOps Agent | TwoStep Labs

## Setup
1. Open an n8n workspace and import source/InvoiceOps_Workflow_Backup.json, or replace it with your actual latest n8n export.
2. Create a Google AI Studio API key and configure the Gemini credential in n8n. Never commit the key.
3. Select Gemini 3.5 Flash Lite, the model used in the successful extended run, if accessible.
4. Execute in test mode and open the newly generated test form.
5. Upload text-based invoice PDFs and the corresponding purchase-order CSV. Never upload a generated report or answer key as the PO input.
6. Review the summary, select Approve Register or Reject Register, and submit.
7. Download the two files from the Binary output of the CSV generation nodes in the execution.

## PO CSV schema
`po_number,vendor,item,quantity,unit_price,total,currency`

## Evaluation
Initial batch: 1 reconciled, 1 exception. Extended batch: 1 reconciled, 7 exceptions. All 10 observed classifications matched expected scenarios. Synthetic data only.

## Limitations
Single-line invoices, no taxes/discounts or OCR. API limits and model output variability can interrupt processing. Retry cap is prompt-based. Empty reports, schema validation, independent final validation, rejection execution and malformed-file recovery are not fully verified. Reports are generated before approval and available to the n8n operator, not through gated public downloads.

The uploaded older backup uses Gemini 3.6 Flash; replace it with the newer actual export before submission if available.

## Team contributions and assigned responsibilities
- **Liya M — System Development & AI Integration:** Complete system build, n8n workflow, Gemini integration, JavaScript reconciliation tools, human approval interface, debugging and end-to-end testing.
- **Dhashami J — Testing & Performance Evaluation:** Synthetic dataset and test-case review, classification verification, metrics calculation, duplicate detection checks and exception evidence verification.
- **Ruthvik V — System Architecture & Guardrails:** Architecture analysis, workflow documentation, validation logic review, guardrail checks, missing-field handling, error recovery analysis and technical report preparation.
- **C Harikrishna — System Validation & Deployment:** End-to-end verification, PDF/CSV processing checks, output validation, API failure and rate-limit analysis, reproducibility checks, demo recording and final packaging.

Liya completed the implementation and documented testing. Other assignments must be confirmed as completed before submission.
