# Request for Comments (RFCs)

---

# Overview

Request for Comments (RFCs) are design proposals for significant features, architectural changes, or platform capabilities that have not yet been accepted into the Cublocks architecture.

RFCs provide a structured process for discussing ideas before they become permanent architectural decisions.

Unlike Architecture Decision Records (ADRs), RFCs are exploratory documents. Their purpose is to evaluate alternatives, identify trade-offs, and gather feedback before implementation begins.

---

# Purpose

RFCs allow the Cublocks architecture to evolve deliberately rather than through ad hoc implementation.

They provide a place to:

- Explore new ideas.
- Evaluate architectural alternatives.
- Identify technical challenges.
- Discuss trade-offs.
- Build consensus.
- Refine proposals before implementation.

An RFC does not represent an approved design.

---

# Relationship to ADRs

RFCs and ADRs serve different purposes.

| RFC                      | ADR                       |
| ------------------------ | ------------------------- |
| Proposal                 | Decision                  |
| Open for discussion      | Accepted                  |
| May change significantly | Permanent record          |
| Explores alternatives    | Documents chosen solution |

A typical workflow is:

```
Idea

↓

RFC Created

↓

Discussion

↓

Revision

↓

Accepted

↓

ADR Created

↓

Architecture Updated

↓

Implementation
```

Not every RFC becomes an ADR.

Some RFCs may be rejected or withdrawn.

---

# When to Create an RFC

Create an RFC when proposing changes that significantly affect the platform.

Examples include:

- New platform capabilities
- Major architectural changes
- New kernel types
- AI integrations
- Cloud services
- Collaboration features
- Plugin APIs
- Project model changes
- New execution environments
- Performance strategies

Small implementation details do not require RFCs.

---

# RFC Lifecycle

Every RFC follows one of the following states.

```
Draft

↓

Discussion

↓

Accepted

↓

Implemented
```

or

```
Draft

↓

Rejected
```

or

```
Draft

↓

Withdrawn
```

The status should always be clearly indicated at the beginning of the document.

---

# Naming Convention

RFCs are numbered sequentially.

Examples:

```
RFC-0001-ai-assistant.md

RFC-0002-cloud-workspaces.md

RFC-0003-collaborative-editing.md
```

Numbers are never reused.

---

# RFC Template

Every RFC should follow the same structure.

```
Title

Status

Authors

Date

Summary

Motivation

Goals

Non-Goals

Proposal

Alternatives

Risks

Open Questions

Migration Strategy

References
```

Maintaining a consistent format makes RFCs easier to review and compare.

---

# Design Principles

Good RFCs should:

- Clearly describe the problem.
- Explain why the change is needed.
- Consider multiple alternatives.
- Identify trade-offs.
- Avoid implementation-specific details where possible.
- Encourage discussion.
- Remain open to revision.

---

# Transition to ADR

Once an RFC has been accepted and its design is considered stable, an Architecture Decision Record (ADR) should be created to document the final architectural decision.

The architecture documentation should then be updated to reflect the approved design.

---

# Summary

RFCs provide Cublocks with a structured process for architectural evolution.

They encourage thoughtful design, transparent decision-making, and collaborative discussion before major platform changes are adopted.
