// Local only. Sends exactly one pair of renders to Google's paid video API.
import { readFile, writeFile, access } from "node:fs/promises";
const id = process.argv[2];
const names = { ceiba: "Ceiba", chaka: "Chaká", exterior: "Exterior" };
if (!Object.hasOwn(names, id)) throw Error("Expected ceiba, chaka or exterior");
const dir = "assets/source/flight-tests";
const high = process.argv.includes("--hq");
const output = dir + "/" + id + (high ? "-hq.mp4" : "-trial.mp4");
const key = process.env.GEMINI_API_KEY;
const brief = await readFile("docs/FLIGHT-TEST.md", "utf8");
const prompt = brief.split(`### ${names[id]} prompt`)[1].split("> ")[1].split("\n")[0];
const frames = await Promise.all(
  ["start", "end"].map(async (phase) => ({
    type: "image",
    mime_type: "image/jpeg",
    data: (await readFile(dir + "/" + id + "-" + phase + ".jpg")).toString("base64"),
  })),
);
const direction = {
  ceiba:
    "Keep the dining table oval and dark. Descend outside the terrace and enter through its center sliding door only once. The overhead ceiling and fan enter from above the frame as the camera lowers past the lintel. Keep the fan stationary.",
  chaka:
    "Aim at the black framed window on the front right. The camera moves through the clear glass between the existing mullions, which stay fixed, and smoothly approaches the sofa. Keep the kitchen at the back and both bedrooms on the left.",
  exterior:
    "Use a slow continuous crane down and arc to camera right around the corner, with no new floors. Keep the angle on the two visible sides of the building. Maintain the rooftop garden, stone street wall and right-hand road throughout. Avoid any abrupt camera acceleration or focus changes.",
};
const timing = high
  ? " One silent ten-second take, very slow even motion distributed across all ten seconds. Begin moving immediately and settle only in the last half second. Make the entire move as if shot in slow motion. " +
    direction[id]
  : " Use a single silent five-second shot.";
const request = {
  model: "gemini-omni-1.2-flash",
  store: false,
  input: [
    ...frames,
    {
      type: "text",
      text: "Interpolate between the first and last frames. " + prompt + timing,
    },
  ],
  response_format: { type: "video", duration: high ? "10s" : "5s", resolution: high ? "1080p" : "720p" },
};
if (!process.argv.includes("--generate")) {
  console.log(id, request.model, request.response_format, prompt);
  process.exit(0);
}
if (!key) throw Error("Set GEMINI_API_KEY only in this local process.");
if (
  await access(output).then(
    () => true,
    () => false,
  )
)
  throw Error("Trial already exists");
const result = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
  method: "POST",
  headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
  body: JSON.stringify(request),
  signal: AbortSignal.timeout(300000),
});
const body = await result.json();
if (!result.ok) {
  console.log(result.status, String(body.error?.message).replaceAll(key, "[redacted]").slice(0, 600));
  process.exit(1);
}
function findVideo(item) {
  if (!item || typeof item !== "object") return;
  if ((item.type === "video" || item.mime_type === "video/mp4") && item.data) return item.data;
  for (const child of Object.values(item)) {
    const data = findVideo(child);
    if (data) return data;
  }
}
const data = findVideo(body);
if (!data) {
  console.log(body.status, Object.keys(body));
  await writeFile(output + ".json", JSON.stringify(body), { mode: 0o600 });
  process.exit(1);
}
await writeFile(output, Buffer.from(data, "base64"), { flag: "wx" });
console.log("Saved", output);
