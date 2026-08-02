# Configuration System

> **Version:** 1.0
> **Subsystem:** Core Runtime
> **Layer:** Platform Infrastructure

---

# Overview

The Configuration System provides a centralized mechanism for storing, retrieving, validating, and observing configuration throughout the Cublocks Platform.

Configuration controls the behavior of the platform without requiring code changes.

Every subsystem receives configuration through the Platform Context rather than accessing files or environment variables directly.

The Configuration System is part of the Core Runtime and is available before any Runtime Participant is initialized.

---

# Purpose

The Configuration System exists to:

- Centralize platform configuration.
- Eliminate duplicated configuration logic.
- Support validation.
- Support default values.
- Support persistence.
- Support runtime updates where appropriate.
- Enable platform portability.

---

# Mental Model

> **Configuration describes how the platform should behave.**

Configuration is not application state.

Configuration changes infrequently.

State changes continuously.

---

# Responsibilities

The Configuration System is responsible for:

- Loading configuration.
- Providing configuration values.
- Validating configuration.
- Persisting configuration.
- Publishing configuration change events.
- Supplying default values.

The Configuration System is **not** responsible for:

- User preferences UI.
- Business logic.
- Runtime state.
- Application data.

---

# Configuration Hierarchy

Configuration values are resolved in the following order.

```
Command Line

↓

Environment

↓

Workspace Configuration

↓

User Configuration

↓

System Configuration

↓

Platform Defaults
```

Higher levels override lower levels.

---

# Configuration Categories

## Platform

Examples:

- Application Mode
- Diagnostics
- Logging
- Telemetry

---

## Workbench

Examples:

- Theme
- Layout
- Startup Behavior

---

## Editor

Examples:

- Font Size
- Tab Size
- Auto Save

---

## Languages

Examples:

- Formatting
- Linting
- IntelliSense

---

## Devices

Examples:

- Serial Port
- Baud Rate
- Upload Speed

---

## Toolchains

Examples:

- Compiler
- SDK Location
- Build Flags

---

## AI

Examples:

- Default Model
- Context Size
- Response Language

---

# Configuration Sources

The Configuration System may load configuration from multiple sources.

Examples:

- JSON files
- Environment variables
- Command-line arguments
- Workspace files
- Cloud profiles (future)

The source of a value should be transparent to consumers.

---

# Configuration Access

Subsystems receive configuration through the Platform Context.

Example:

```typescript
context.configuration;
```

Subsystems should not read configuration files directly.

---

# Validation

Every configuration value should be validated before use.

Validation includes:

- Type checking
- Range validation
- Enum validation
- Dependency validation

Invalid configuration should never enter the Running state.

---

# Default Values

Every configuration key should define a sensible default.

This ensures the platform remains functional even when optional configuration is absent.

---

# Runtime Updates

Some configuration values may change while the platform is running.

Examples:

- Theme
- Font Size
- Language
- AI Provider

When configuration changes, the Configuration System publishes a `ConfigurationChanged` event.

Consumers decide whether the change requires immediate action or a restart.

---

# Configuration Events

Examples include:

```
ConfigurationLoaded

ConfigurationChanged

ConfigurationReset
```

These events allow interested Runtime Participants to react to configuration updates.

---

# Ownership

The Configuration System owns:

- Configuration loading
- Validation
- Persistence
- Default values

Subsystems own how they interpret configuration.

---

# Best Practices

✓ Keep configuration declarative.

✓ Validate before use.

✓ Document every public configuration option.

✓ Prefer defaults over required values.

✗ Do not store runtime state in configuration.

✗ Do not access configuration files directly.

✗ Do not duplicate configuration logic.

---

# Future Evolution

The Configuration System has been designed to support:

- Profiles
- Workspace overrides
- Team settings
- Cloud synchronization
- Secure secrets
- Live configuration updates

These capabilities should extend the Configuration System without changing its public contract.

---

# Related Documents

- platform-runtime.md
- dependency-injection.md
- state.md
- events.md
- engineering/documentation.md

---

# Summary

The Configuration System provides a consistent, validated, and centralized mechanism for managing platform configuration.

By separating configuration from runtime state and exposing it through the Platform Context, Cublocks ensures predictable behavior, portability, and long-term maintainability.
