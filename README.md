# SWIFT Charge Transparency Studio
**A customer fee-disclosure casebook, not a payment processor.** Trace who bore each documented charge and decide what can be explained to a customer, without presenting an unexplained remainder as a fee.

[Interactive casebook](https://rpate2000.github.io/swift-charge-transparency/)
![Casebook preview](preview.webp)

## Start here
Open **CT-077**. The USD 15.00 credit gap has USD 9.00 of matched deduction evidence. The remaining USD 6.00 is unattributed. Inspect the legacy tags and export a plain-English explanation. Compare with CT-152, where an OUR instruction and a declared receiver charge do not explain the observed short credit.

| Case | Evidence decision |
| --- | --- |
| CT-041 | EUR 7.50 short credit fully explained; EUR 12.00 separate sender fee excluded from the gap |
| CT-077 | USD 9.00 documented deduction; USD 6.00 remains unattributed |
| CT-108 | USD instruction and CAD credit; missing conversion evidence prevents a short-credit or FX-fee conclusion |
| CT-152 | EUR 2.00 short credit remains unproven despite OUR and 71G; separate sender fee documented |
| CT-203 | Claim exceeds observed short credit; suppress attribution and request corrected evidence |

## Scenario controls
Open **Run a what-if scenario** to independently edit the credit amount, switch its currency, or exclude the deduction evidence. An unexplained remainder never becomes a confirmed fee. A currency mismatch disables comparison, and exports made from edited scenarios are visibly marked as simulations. Use **Reset to reviewed case** to restore the original evidence.

## Run and verify
```sh
python -m http.server 8080
# Open http://localhost:8080
python audit.py
python -m unittest -v
```

A dependency-free browser client reads five shared JSON fixtures. SQL independently reconstructs the attribution output through a SQLite CTE and conditional aggregation; the Python audit compares every fixture to the SQL results. Integer minor units avoid floating-point errors in the evidence arithmetic. The analysis compares same-currency instructed amount and final credit, never assumes the interbank settlement amount equals customer credit, and never treats a separately billed sender fee as a credit deduction. The cases use currencies with two decimal places only.

### Scope and sources
An independent portfolio study with fictional message excerpts, figures, and evidence records. It does not parse full messages, validate Swift network rules, provide current operational instructions, infer real bank fees or FX spreads, access Swift systems, or transmit payments. Full attribution is a statement about this synthetic case packet, not proof that other fees do not exist. A real case may need the credit advice, billed-fee receipts, conversion voucher or direct bank confirmation.

Historical references: [Swift Standards Category 1: MT 103, amount and charges fields](https://www2.swift.com/knowledgecentre/rest/v1/publications/us1m_20230720/2.0/us1m_20230720.pdf?logDownload=true#page=170) and [Swift: Charging options in MT 103](https://www.swift.com/myswift/services/training/swift-training-catalogue/browse-swift-training-catalogue/charging-options-mt-103).
