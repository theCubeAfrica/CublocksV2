# Cublocks Architecture Index

> **Version:** 1.0

---

# Purpose

This document provides a unique identifier for every major architectural element within the Cublocks Platform.

Identifiers enable traceability between:

- Requirements
- Domains
- Capabilities
- Use Cases
- Commands
- Events
- Contracts
- Services
- Providers

Identifiers are stable and must never be reused.

---

# Domain IDs

| ID      | Domain                      |
| ------- | --------------------------- |
| DOM-001 | Platform Domain             |
| DOM-002 | Workspace Management Domain |
| DOM-003 | Workbench Domain            |
| DOM-004 | Execution Domain            |
| DOM-005 | Language Domain             |
| DOM-006 | Device Management Domain    |
| DOM-007 | Toolchain Domain            |
| DOM-008 | Extension Domain            |
| DOM-009 | Intelligence Domain         |
| DOM-010 | Education Domain            |

---

# Capability IDs

| ID      | Capability           | Domain  |
| ------- | -------------------- | ------- |
| CAP-001 | Workspace Management | DOM-002 |
| CAP-002 | Project Management   | DOM-002 |
| CAP-003 | Document Management  | DOM-002 |
| CAP-004 | Asset Management     | DOM-002 |
| CAP-005 | Search               | DOM-002 |
| CAP-006 | Navigation           | DOM-002 |

Additional capabilities will be added as the architecture evolves.

---

# Reserved Prefixes

| Prefix | Meaning                      |
| ------ | ---------------------------- |
| DOM    | Domain                       |
| CAP    | Capability                   |
| UC     | Use Case                     |
| CMD    | Command                      |
| EVT    | Event                        |
| CON    | Contract                     |
| SRV    | Service                      |
| PRV    | Provider                     |
| OBJ    | Domain Object                |
| ADR    | Architecture Decision Record |
| REQ    | Requirement                  |

---

# Rules

- IDs are immutable.
- IDs are never reused.
- IDs are globally unique.
- IDs are referenced throughout the architecture.
