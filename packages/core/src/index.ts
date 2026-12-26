// The application layer owns its interfaces. Infrastructure supplies the adapters.
export interface Clock {
  now(): Date;
}
