# ADR-0001: Platform-Owned Service Registry

**Status:** Accepted

**Date:** 2026-08-01

---

# Context

Cublocks is designed as a modular development platform consisting of many independent subsystems.

Examples include:

- Workbench
- Plugins
- Kernels
- Languages
- Devices
- Projects
- Toolchains

These subsystems require access to shared platform capabilities while remaining loosely coupled.

A mechanism is required to provide platform services without introducing unnecessary dependencies.

---

# Decision

Cublocks shall use a **Platform-Owned Service Registry**.

The Service Registry is responsible for:

- Registering services
- Discovering services
- Resolving dependencies
- Managing service lifetimes

The registry is owned exclusively by the Platform instance.

It is **not** implemented as a global singleton.

---

# Rationale

Owning the Service Registry within the Platform provides several advantages.

## Loose Coupling

Consumers depend only on service interfaces.

They do not know how services are created.

---

## Testability

Alternative service implementations can be injected during testing.

---

## Replaceable Implementations

Services can evolve without changing consumers.

---

## Multi-Window Support

Future desktop versions may host multiple independent Platform instances.

A global singleton would prevent this.

---

## Embedded Platforms

Cublocks may eventually run:

- Desktop
- Browser
- Education kiosks
- Cloud workspaces

Each platform instance should maintain its own service container.

---

# Alternatives Considered

## Global Singleton

Example:

```typescript
ServiceRegistry.instance();
```

Rejected.

Reasons:

- Global mutable state
- Difficult testing
- Hidden dependencies
- Poor isolation
- No support for multiple platform instances

---

## Manual Dependency Wiring

Every component constructs its own dependencies.

Rejected.

Reasons:

- Tight coupling
- Duplicate construction logic
- Difficult maintenance
- Hard to extend

---

## Third-Party Dependency Injection Framework

Use an external dependency injection container.

Deferred.

Reasons:

- Additional dependency
- Reduced architectural control
- Unnecessary complexity at this stage

The architecture remains compatible with future adoption if needed.

---

# Consequences

Positive:

- Consistent service resolution
- Loose coupling
- Easier testing
- Better modularity
- Cleaner architecture

Trade-offs:

- Slightly more infrastructure
- Requires service registration
- Additional startup coordination

These costs are acceptable given the long-term benefits.

---

# Related Documents

- 04-services/01-overview.md
- 04-services/02-service-registry.md
- 03-core
- 05-workbench
