import { atmosphere, type Interior } from "./atmosphere";
import {
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from "three";

const WIDEST = 0.82;

export type Framing = { zoom?: number; pitch?: number; yaw?: number; elapsed?: number; image?: HTMLImageElement };
type Room = { src: string; high?: string; interior?: Interior };

// Keep the camera and WebGL context alive between rooms. Only the current
// panorama occupies GPU memory while the destination image is downloading.
export function mount(
  canvas: HTMLCanvasElement,
  cover: HTMLCanvasElement,
  framing: Framing,
  fail: () => void,
  preview = false,
) {
  const renderer = new WebGLRenderer({
    canvas,
    preserveDrawingBuffer: preview,
    antialias: devicePixelRatio < 2,
    powerPreference: "low-power",
  });
  const scene = new Scene();
  const camera = new PerspectiveCamera(70, 1, 0.1, 20);
  const sphere = new SphereGeometry(10, 96, 64);
  sphere.scale(1, 1, -1);
  let material: MeshBasicMaterial | undefined;
  let effects: ReturnType<typeof atmosphere> | undefined;
  let texture: Texture | undefined;
  let live = true,
    loaded = false,
    yaw = framing.yaw ?? 0,
    pitch = framing.pitch ?? 0,
    zoom = framing.zoom ?? WIDEST;
  let pins: HTMLElement[] = [];
  let fade: Animation | undefined;
  const loader = new TextureLoader();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  // Capture just the outgoing viewport, including the fan and its exact
  // orientation. Blend in screen space so the lens never changes mid-fade.
  function capture() {
    if (!loaded || reduced.matches) return false;
    const ctx = cover.getContext("2d");
    if (!ctx) return false;
    renderer.render(scene, camera);
    // If another move interrupts a dissolve, start from the visible mix.
    if (fade?.playState === "running" && cover.width === canvas.width && cover.height === canvas.height) {
      ctx.globalAlpha = 1 - Number(getComputedStyle(cover).opacity);
    } else {
      cover.width = canvas.width;
      cover.height = canvas.height;
    }
    ctx.drawImage(canvas, 0, 0);
    ctx.globalAlpha = 1;
    return true;
  }

  function releaseRoom() {
    effects?.dispose();
    scene.clear();
    material?.dispose();
    texture?.dispose();
  }

  function show(room: Room, ready: () => void) {
    const { src, high, interior } = room;
    const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const full =
      high &&
      renderer.capabilities.maxTextureSize >= 8192 &&
      (device.deviceMemory ?? 8) > 4 &&
      !device.connection?.saveData;
    let cancelled = false;
    async function load() {
      try {
        // Start with the decoded preview immediately and upgrade only the texture.
        const seed = !loaded && framing.image;
        const next = seed
          ? new Texture(seed)
          : await loader.loadAsync(full ? high : src).catch((error) => {
              if (!full || cancelled) throw error;
              return loader.loadAsync(src);
            });
        if (!live || cancelled) {
          next.dispose();
          return;
        }
        const blend = capture();
        fade?.cancel();
        releaseRoom();
        texture = next;
        texture.colorSpace = SRGBColorSpace;
        if (seed) texture.needsUpdate = true;
        material = new MeshBasicMaterial({ map: texture });
        scene.add(new Mesh(sphere, material));
        effects = interior ? atmosphere(scene, material, interior) : undefined;
        effects?.advance(elapsed);
        // Each panorama's zero heading points at its own main feature.
        if (loaded) yaw = 0;
        pins = Array.from(canvas.parentElement!.querySelectorAll<HTMLElement>("[data-bearing]"));
        loaded = true;
        draw();
        if (blend) {
          fade = cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: "cubic-bezier(.4,0,.2,1)" });
          fade.onfinish = () => {
            cover.width = cover.height = 1;
          };
        }
        ready();
        sync();
        if (seed && full) {
          const detail = await loader.loadAsync(high).catch(() => null);
          if (!detail) return;
          if (cancelled || !live || texture !== next) {
            detail.dispose();
            return;
          }
          detail.colorSpace = SRGBColorSpace;
          texture = material.map = detail;
          next.dispose();
          draw();
        }
      } catch {
        if (live && !cancelled) fail();
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }
  let visible = false,
    frame = 0,
    enabled = !preview,
    elapsed = framing.elapsed ?? 0,
    previous = 0;
  function animate(now: number) {
    if (!effects || !live) return;
    if (now - previous >= 1000 / 60 - 1) {
      elapsed += previous ? Math.min(0.1, (now - previous) / 1000) : 0;
      previous = now;
      effects.advance(elapsed);
      renderer.render(scene, camera);
    }
    frame = requestAnimationFrame(animate);
  }
  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (enabled && loaded && effects && visible && !document.hidden && !reduced.matches)
      frame = requestAnimationFrame(animate);
  }
  function setActive(value: boolean) {
    if (enabled === value) return;
    enabled = value;
    sync();
  }
  function snapshot(): Framing {
    return { yaw, pitch, zoom, elapsed, image: texture?.image as HTMLImageElement | undefined };
  }
  reduced.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  const point = new Vector3();
  function draw() {
    if (!loaded) return;
    const aspect = camera.aspect;
    const vfov = Math.min(86, (360 / Math.PI) * Math.atan(Math.tan((54 * Math.PI) / 180) / aspect)) / zoom;
    camera.fov = vfov;
    camera.updateProjectionMatrix();
    pitch = Math.max(-0.66, Math.min(0.66, pitch));
    framing.zoom = zoom;
    framing.pitch = pitch;
    camera.lookAt(Math.cos(yaw), Math.tan(pitch), Math.sin(yaw));
    renderer.render(scene, camera);
    if (effects && effects.visible(camera) !== visible) {
      visible = !visible;
      sync();
    }
    for (const pin of pins) {
      const bearing = Number(pin.dataset.bearing);
      const a = (bearing * Math.PI) / 180;
      point.set(Math.cos(a), Number(pin.dataset.elevation ?? -0.19), Math.sin(a)).project(camera);
      // Both bedroom doors share a hallway. Keep the labels in reach on narrow screens.
      const compact = pin.dataset.elevation !== undefined && canvas.clientWidth < 850;
      pin.hidden = point.z > 1 || point.z < 0 || Math.abs(point.x) > (compact ? 2.6 : 0.8) || Math.abs(point.y) > 0.61;
      const left = (point.x + 1) * 50;
      pin.style.left = compact ? "clamp(74px, " + left + "%, calc(100% - 74px))" : left + "%";
      pin.style.top = compact ? (bearing < -30 ? "36%" : "46%") : (1 - point.y) * 50 + "%";
    }
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 3, Math.sqrt(4200000 / (w * h))));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  const points = new Map<number, PointerEvent>();
  function distance() {
    const [a, b] = Array.from(points.values());
    return Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY));
  }
  function changeZoom(factor: number) {
    zoom = Math.min(1.85, Math.max(WIDEST, zoom * factor));
    draw();
  }
  canvas.onpointerdown = (e) => {
    canvas.focus({ preventScroll: true });
    canvas.setPointerCapture(e.pointerId);
    points.set(e.pointerId, e);
  };
  canvas.onlostpointercapture = (e) => points.delete(e.pointerId);
  canvas.onpointermove = (e) => {
    const last = points.get(e.pointerId);
    if (!last) return;
    const d = points.size === 2 ? distance() : 0;
    points.set(e.pointerId, e);
    if (d) {
      changeZoom(distance() / d);
      return;
    }
    const scale = (camera.fov * Math.PI) / 180 / canvas.clientHeight;
    yaw -= (e.clientX - last.clientX) * scale;
    pitch += (e.clientY - last.clientY) * scale;
    draw();
  };
  canvas.onwheel = (e) => {
    if (preview) return;
    e.preventDefault();
    changeZoom(Math.exp(-e.deltaY * 0.001));
  };
  canvas.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "+", "-", "Home"].includes(e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    control(e.key);
  };
  function control(key: string) {
    if (key === "Home") {
      yaw = pitch = 0;
      zoom = WIDEST;
    }
    if (key === "ArrowLeft") yaw -= 0.17;
    if (key === "ArrowRight") yaw += 0.17;
    if (key === "ArrowUp") pitch += 0.12;
    if (key === "ArrowDown") pitch -= 0.12;
    changeZoom(key === "+" ? 1.15 : key === "-" ? 1 / 1.15 : 1);
  }
  canvas.addEventListener("webglcontextlost", fail);
  function dispose() {
    live = false;
    cancelAnimationFrame(frame);
    document.removeEventListener("visibilitychange", sync);
    reduced.removeEventListener("change", sync);
    fade?.cancel();
    releaseRoom();
    observer.disconnect();
    canvas.removeEventListener("webglcontextlost", fail);
    canvas.onwheel =
      canvas.onkeydown =
      canvas.onpointerdown =
      canvas.onpointermove =
      canvas.onlostpointercapture =
        null;
    sphere.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }
  return { dispose, control, show, setActive, snapshot };
}
