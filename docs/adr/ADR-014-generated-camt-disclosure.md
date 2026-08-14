# ADR-014: Generated CAMT is explicitly user-created

Status: accepted — 2026-08-12

## Context

CAMT generated from CSV, Excel, or MT940 could be mistaken for a bank-issued or authenticated statement.

## Decision

Generated CAMT is prominently labelled user-generated in the interface, download flow, and provenance report. The system does not invent bank authentication, official references, signatures, BICs, legal sequence numbers, balances, parties, or transaction codes. Generated output must pass its exact XSD and reopen successfully before download.

## Consequences

Generation ships after safe viewing and validation, behind a kill switch. Valid XML is not described as authentic bank evidence.

