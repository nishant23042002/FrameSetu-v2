# Deployment boundaries

The infrastructure plan uses Mumbai for production data and recovery copies. The AWS and Vercel directories are reserved for reviewed configuration. No deployment configuration or credentials are active. Use separate environments and roles for local, staging and production. Keep secrets in managed stores and never commit them.

See the [integration plan](../docs/architecture/FrameSetu-V2-Integrations.md) and [security plan](../docs/architecture/FrameSetu-V2-Security.md).
