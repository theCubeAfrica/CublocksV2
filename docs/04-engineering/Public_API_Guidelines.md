# Public API Guidelines

> Version: 1.0

---

# Overview

Every architectural subsystem within Cublocks exposes a Public API.

The Public API is the only entry point through which other subsystems may interact.

Implementation details remain private.

---

# Folder Structure

Every subsystem follows the same organization.

```
subsystem/

README.md

public/

internal/

tests/

docs/
```

---

# Public Folder

The `public` directory contains stable contracts.

Examples include:

- interfaces
- public services
- public events
- public commands
- providers
- exported types

Everything inside `public` may be imported by other subsystems.

---

# Internal Folder

The `internal` directory contains implementation details.

Examples include:

- concrete classes
- algorithms
- helpers
- internal state
- implementation utilities

Nothing inside `internal` should be imported outside the subsystem.

---

# Import Rules

Allowed

```
import { IKernel } from "@cublocks/kernels/public";
```

Allowed

```
import { IWorkspaceService } from "@cublocks/services/public";
```

Forbidden

```
import { PythonKernel } from "@cublocks/kernels/internal";
```

Forbidden

```
import { WorkspaceService } from "@cublocks/services/internal";
```

---

# Design Principle

Consumers depend upon contracts.

Implementations depend upon contracts.

Implementations never become dependencies.

---

# Benefits

- Stable APIs
- Better encapsulation
- Easier refactoring
- Improved modularity
- Independent subsystem evolution

---

# Summary

Every subsystem is treated as an independent module.

Its Public API represents a stable contract.

Its Internal implementation remains private.
