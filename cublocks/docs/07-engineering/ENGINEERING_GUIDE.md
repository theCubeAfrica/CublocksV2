# Cublocks Engineering Guide

> **Project:** Cublocks
> **Version:** 1.0
> **Status:** Active
> **Audience:** All Contributors

---

# Purpose

The Engineering Guide defines the development standards, coding conventions, testing strategy, and engineering practices used throughout the Cublocks Platform.

Unlike the Architecture documentation, which defines _what_ the platform is, this guide defines _how_ it should be implemented.

The goal is consistency, maintainability, and long-term quality.

---

# Engineering Philosophy

Every implementation should strive for:

- Simplicity
- Readability
- Explicitness
- Testability
- Maintainability
- Replaceability
- Performance where appropriate

Readable code is preferred over clever code.

---

# Development Principles

## Architecture First

Implementation follows the architecture.

Implementation must not redefine architectural concepts.

---

## Contract First

Public contracts should be designed before implementations.

Consumers depend on contracts, never concrete implementations.

---

## Test First (Core Runtime)

The Core Runtime should follow Test-Driven Development.

Development cycle:

Design

↓

Test

↓

Implementation

↓

Refactor

---

## Incremental Delivery

Implement one capability completely before starting another.

Avoid partially implemented systems.

---

# Repository Structure

```
apps/
packages/
docs/
tools/
scripts/
tests/
```

Each top-level directory has a single responsibility.

---

# Package Organization

Every package follows the same structure.

```
package/

src/

public/

internal/

tests/

README.md

CHANGELOG.md
```

---

# Public API

Only the `public/` directory is exported.

Example:

```
public/

index.ts

IWorkspaceService.ts
```

Everything else remains internal.

Consumers must never import internal implementation files.

---

# Dependency Rules

Dependencies flow in one direction.

```
Applications

↓

Domains

↓

Core

↓

Shared
```

Dependencies must never point upward.

Cross-domain communication occurs only through public contracts.

---

# TypeScript Standards

## Compiler

Use strict mode.

```
strict: true
```

Avoid disabling compiler checks.

---

## Types

Prefer explicit types.

Avoid `any`.

Use `unknown` when appropriate.

Interfaces define public contracts.

Type aliases define value types.

---

## Naming

Interfaces

```
IWorkspaceService
```

Classes

```
WorkspaceService
```

Enums

```
WorkspaceState
```

Commands

```
OpenWorkspaceCommand
```

Events

```
WorkspaceOpenedEvent
```

Providers

```
LocalWorkspaceProvider
```

Files

```
workspace-service.ts
```

Folders

```
workspace-management
```

---

# Error Handling

Errors should be categorized.

Examples:

- ValidationError
- ConfigurationError
- ProviderError
- RuntimeError

Avoid throwing generic `Error`.

Operational failures should return structured results where appropriate.

---

# Asynchronous Code

Use async/await.

Avoid deeply nested promise chains.

Long-running operations should publish progress through events when appropriate.

---

# Logging

Logging should be structured.

Every log entry should include:

- Timestamp
- Level
- Source
- Message

Avoid logging sensitive information.

---

# Events

Events describe completed facts.

Examples:

```
WorkspaceOpened

DocumentSaved

ExecutionFinished
```

Events should be immutable.

Events must not contain business logic.

---

# Commands

Commands express intent.

Examples:

```
OpenWorkspace

SaveDocument

RunFile
```

Commands should contain only the information required to perform an action.

---

# Services

Services coordinate business behavior.

Services should:

- Validate input
- Coordinate Providers
- Publish Events
- Manage State

Services should not:

- Render UI
- Access platform-specific APIs directly
- Contain presentation logic

---

# Providers

Providers implement technology-specific behavior.

Examples:

- LocalFileSystemProvider
- CloudWorkspaceProvider
- WebSerialProvider

Providers should remain replaceable.

---

# Testing Strategy

Testing follows the testing pyramid.

```
Architecture Tests

↓

Integration Tests

↓

Unit Tests
```

Every public contract should have tests.

Every capability should have integration tests.

---

# Code Reviews

Every Pull Request should verify:

- Architecture compliance
- Dependency direction
- Public API stability
- Test coverage
- Documentation updates
- Naming consistency

---

# Documentation

Every public package should contain:

- README
- CHANGELOG

Public APIs should include documentation comments.

Architecture changes require ADRs.

---

# Performance

Optimize only after measurement.

Prefer correctness and clarity over premature optimization.

---

# Security

Validate all external inputs.

Do not expose secrets.

Use least-privilege principles.

Review dependencies regularly.

---

# Continuous Integration

Every Pull Request should:

- Build successfully
- Pass linting
- Pass tests
- Pass type checking

Main branch should remain releasable.

---

# Version Control

Commit messages should follow a consistent convention.

Examples:

```
feat(runtime): add PlatformContext

fix(workspace): prevent duplicate workspace loading

docs(architecture): update capability model

test(events): add EventBus integration tests

refactor(core): simplify dependency container
```

---

# Pull Request Checklist

Before merging:

- Architecture respected
- Tests added or updated
- Documentation updated
- No circular dependencies
- Public API reviewed
- Build successful

---

# Architecture Compliance

Implementation should always align with:

- PROJECT_CHARTER.md
- ARCHITECTURE.md
- CURRENT_STATE.md

If implementation requires architectural change:

Create an ADR before implementation.

---

# Summary

The Engineering Guide defines how Cublocks is built.

By following consistent engineering practices, the platform remains maintainable, testable, extensible, and aligned with its architectural foundation.
