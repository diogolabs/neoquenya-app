import { AzureTtsProvider } from "../../src/lib/tts/azureProvider.ts";
import { EdgeTtsProvider } from "../../src/lib/tts/edgeProvider.ts";

export function getActiveTtsProviderName() {
  const configured = (process.env.TTS_PROVIDER || "").toLowerCase().trim();
  if (configured === "azure") return "azure";
  if (configured === "edge") return "edge";
  if (process.env.AZURE_SPEECH_KEY && process.env.AZURE_SPEECH_REGION) {
    return "azure";
  }
  return "edge";
}

export function createTtsProvider() {
  return getActiveTtsProviderName() === "azure"
    ? new AzureTtsProvider()
    : new EdgeTtsProvider();
}
