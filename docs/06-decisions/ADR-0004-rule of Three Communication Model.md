# ADR-0004: Rule of Three Communication Model

**Status:** Accepted

**Date:** 2026-08-01

---

# Context

As the Cublocks Platform grows, independent subsystems require a consistent mechanism for communication.

Allowing arbitrary communication patterns increases coupling, reduces maintainability, and makes the platform difficult to reason about.

A small, well-defined communication model is required.

---

# Decision

Cublocks adopts the **Rule of Three Communication Model**.

Subsystems communicate using only three mechanisms:

1. Dependency Injection
2. Commands
3. Events

No additional communication mechanisms should be introduced without a new Architecture Decision Record.

---

# Dependency Injection

Dependency Injection establishes long-lived relationships.

Purpose:

"I need this capability."

Examples:

- Platform Context
- Workspace Service
- Logger
- Configuration

---

# Commands

Commands request work.

Purpose:

"Please perform this action."

Examples:

- Open Project
- Save File
- Flash Device
- Run Notebook

Commands express intent.

---

# Events

Events communicate completed work.

Purpose:

"This has already happened."

Examples:

- ProjectOpened
- FileSaved
- DeviceConnected
- KernelStarted

Events communicate facts.

---

# Benefits

The Rule of Three provides:

- Consistent communication
- Reduced coupling
- Better maintainability
- Predictable architecture
- Easier testing

---

# Prohibited Patterns

The following patterns should not be used for subsystem communication:

- Global state
- Singleton communication
- Direct implementation calls
- Cross-subsystem callbacks
- Hidden dependencies

---

# Summary

Every interaction between architectural subsystems should occur through Dependency Injection, Commands, or Events.
