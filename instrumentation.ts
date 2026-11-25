export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { configureLogging } = await import("@/lib/logging/config");
    await configureLogging();
  }
}