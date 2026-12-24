import { preloadHeroFallbackForDevice } from "@/lib/hero-fallback";

preloadHeroFallbackForDevice();

// Install the React hook before evaluating React DOM or development annotation tools.
async function start() {
  if (import.meta.env.DEV || import.meta.env.MODE === "profiling") {
    const { installCollector } = await import("../scripts/react-perf/collector.mjs");
    installCollector({ buildType: import.meta.env.DEV ? "development" : "profiling" });
  }
  const { started } = await import("./bootstrap");
  await started;
}

start().catch((error: unknown) => {
  // The app did not start, so bring back the controls that work without it.
  delete document.documentElement.dataset.js;
  throw error;
});
