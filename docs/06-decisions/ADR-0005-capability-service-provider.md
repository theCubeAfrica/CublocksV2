# ADR-0005: Capability–Service–Provider Architecture

**Status:** Accepted

**Date:** 2026-08-02

---

# Context

The Cublocks Platform provides numerous functional capabilities including:

- Workspace Management
- Project Management
- Code Execution
- Language Intelligence
- Device Communication
- Toolchains
- AI Assistance
- Storage
- Debugging

Each capability may support multiple implementations.

For example, code execution may be provided by:

- CPython
- MicroPython
- Pyodide
- Remote Python

Similarly, device communication may support:

- ESP32
- Arduino
- Raspberry Pi Pico
- micro:bit

The platform requires an architecture that separates platform capabilities from their implementations.

---

# Decision

Cublocks adopts the **Capability–Service–Provider** architecture.

Every functional feature of the platform is modeled using three architectural layers.

```
Capability

↓

Service

↓

Provider
```

Each layer has a distinct responsibility.

---

# Capability

A Capability defines **what** the platform offers.

Capabilities represent concepts rather than implementations.

Examples include:

- Workspace
- Projects
- Documents
- Execution
- Devices
- Languages
- Toolchains
- AI

Capabilities are part of the platform architecture.

---

# Service

A Service coordinates a Capability.

Responsibilities include:

- business logic
- state ownership
- command handling
- event publication
- provider selection
- capability orchestration

A Service does not perform implementation-specific work.

---

# Provider

A Provider performs implementation-specific work.

Examples include:

Execution Providers

- CPython
- MicroPython
- Pyodide

Device Providers

- ESP32
- Arduino
- Raspberry Pi Pico

Language Providers

- Python
- Blockly
- Markdown

Providers are replaceable.

Multiple Providers may implement the same Capability.

---

# Responsibilities

| Layer      | Responsibility                   |
| ---------- | -------------------------------- |
| Capability | Defines what the platform offers |
| Service    | Coordinates the capability       |
| Provider   | Implements the capability        |

Each layer has one clear responsibility.

---

# Benefits

The Capability–Service–Provider architecture provides:

- loose coupling
- replaceable implementations
- platform extensibility
- easier testing
- plugin integration
- hardware independence

---

# Example

```
Capability

Execution

↓

Execution Service

↓

MicroPython Provider

↓

ESP32
```

The Workbench requests the Execution Capability.

The Execution Service selects the appropriate Provider.

The Provider performs the implementation.

---

# Consequences

Positive:

- Stable service contracts.
- Multiple implementations.
- Cleaner architecture.
- Future cloud execution.
- Plugin-friendly design.

Trade-offs:

- Additional abstraction.
- More architectural components.

The benefits outweigh the additional complexity.

---

# Related Documents

- 04-services/service-model.md
- 07-kernels
- 08-languages
- 09-devices
