# Business modules

The module list and ownership boundaries are defined in the [project plan](../../docs/architecture/FrameSetu-V2-Project-Structure.md). Keep business rules independent of HTTP, database drivers and provider SDKs. Each module owns its operations and exposes only the interfaces needed by the calling use case.
