# Architecture Traceability Matrix

> **Version:** 1.0

---

# Purpose

The Traceability Matrix connects architectural concepts across the Cublocks Platform.

It enables contributors to trace a feature from user intent through implementation.

---

| Requirement | Use Case                | Command                 | Contract                  | Service                  | Provider                       | Events                   |
| ----------- | ----------------------- | ----------------------- | ------------------------- | ------------------------ | ------------------------------ | ------------------------ |
| REQ-001     | UC-001 Create Workspace | CMD-001 CreateWorkspace | CON-001 IWorkspaceService | SRV-001 WorkspaceService | PRV-001 LocalWorkspaceProvider | EVT-001 WorkspaceCreated |
| REQ-002     | UC-002 Open Project     | CMD-002 OpenProject     | CON-002 IProjectService   | SRV-002 ProjectService   | PRV-002 LocalProjectProvider   | EVT-002 ProjectOpened    |
| REQ-003     | UC-003 Save Document    | CMD-003 SaveDocument    | CON-003 IDocumentService  | SRV-003 DocumentService  | PRV-003 LocalDocumentProvider  | EVT-003 DocumentSaved    |

---

# Purpose of Traceability

The matrix enables engineers to answer questions such as:

- Which Service implements this Requirement?
- Which Command triggers this Capability?
- Which Events are published?
- Which Provider performs the work?
- Which Contract is exposed to consumers?

Every implemented feature should appear within this matrix.
