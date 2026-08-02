# Service Model

> **Version:** 1.0
> **Subsystem:** Platform Services
> **Layer:** Platform Capabilities

---

# Overview

The Service Model defines how functional capabilities are represented and delivered throughout the Cublocks Platform.

Services represent the operational capabilities of the platform.

They encapsulate business logic, own domain state, coordinate Providers, and expose stable contracts to the rest of the platform.

Services are the primary mechanism through which higher-level subsystems interact with platform functionality.

---

# Mental Model

> **Capabilities describe what the platform offers.**

> **Services coordinate those capabilities.**

> **Providers implement those capabilities.**

```
Capability

↓

Service

↓

Provider
```

This model separates architectural intent from implementation.

---

# Purpose

The Service Model exists to:

- Standardize platform capabilities.
- Encapsulate business logic.
- Hide implementation details.
- Support multiple Providers.
- Enable plugins.
- Simplify future expansion.

---

# Architecture

```
Workbench

↓

Commands

↓

Capability Service

↓

Provider

↓

Runtime
```

The Workbench never communicates directly with Providers.

Providers never communicate directly with the Workbench.

The Service coordinates the interaction.

---

# Service Responsibilities

Every Service is responsible for:

- exposing a platform capability
- owning domain state
- validating requests
- selecting Providers
- coordinating operations
- publishing Events
- handling Commands

---

# Service Principles

## Services Own Capabilities

Examples:

```
Workspace Capability

↓

Workspace Service
```

```
Execution Capability

↓

Execution Service
```

---

## Services Hide Implementations

Consumers never know which Provider performs the work.

Example:

```
RunFile

↓

Execution Service

↓

MicroPython Provider
```

or

```
RunFile

↓

Execution Service

↓

Pyodide Provider
```

The caller remains unchanged.

---

## Services Own State

Every Service owns its own domain state.

Examples:

Workspace Service

- open workspace
- active project

Execution Service

- active kernel
- running jobs

Device Service

- connected devices

---

## Services Publish Events

Examples:

```
WorkspaceOpened

ProjectCreated

KernelStarted

DeviceConnected
```

The Service publishes Events after successful state changes.

---

## Services Handle Commands

Examples:

```
OpenWorkspace

RunFile

FlashDevice

SaveDocument
```

Commands represent intent.

Services implement that intent.

---

# Provider Selection

A Service selects the appropriate Provider based on:

- project type
- language
- target device
- configuration
- user preference
- availability

Provider selection remains an internal responsibility of the Service.

---

# Public Contracts

Services expose stable interfaces.

Examples:

```
IWorkspaceService

IExecutionService

IDeviceService

ILanguageService
```

Consumers depend on interfaces rather than implementations.

---

# Lifecycle

Services follow the Platform Lifecycle defined by the Core Runtime.

```
Created

↓

Initializing

↓

Running

↓

Stopping

↓

Disposed
```

The Runtime Manager coordinates lifecycle transitions.

---

# Relationship to the Rule of Three

Services participate in all three communication mechanisms.

**Dependency Injection**

Services receive infrastructure through the Platform Context.

**Commands**

Services execute Commands.

**Events**

Services publish Events after successful operations.

---

# Future Evolution

The Service Model supports:

- cloud providers
- remote execution
- AI providers
- classroom services
- simulation providers
- robotics providers
- distributed execution

The Service contracts remain stable while Providers continue to evolve.

---

# Related Documents

- README.md
- service-registry.md
- service-contracts.md
- service-events.md
- ADR-0005
- 03-core/platform-runtime.md

---

# Summary

The Service Model defines the functional architecture of the Cublocks Platform.

By separating Capabilities, Services, and Providers, Cublocks achieves a modular, extensible, and implementation-independent architecture that can support multiple execution environments, hardware platforms, and future technologies without changing its public contracts.
