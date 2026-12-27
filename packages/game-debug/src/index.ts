/** The caller must guard installation with import.meta.env.DEV. */
export function exposeDebug<T extends object>(host: object, api: T) {
  if ("__forge" in host) throw new Error("Debug API already installed");
  Object.defineProperty(host, "__forge", { value: api, configurable: true });
  return () => {
    if (Reflect.get(host, "__forge") === api)
      Reflect.deleteProperty(host, "__forge");
  };
}
