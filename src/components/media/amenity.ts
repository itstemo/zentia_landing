import { Camera, Mesh, PlaneGeometry, ShaderMaterial, Texture, WebGLRenderer } from "three";
import fragmentShader from "./amenity.frag?raw";

const scenes = ["alberca", "terraza", "cowork", "servicios", "estacionamiento"];

// Reuse one renderer for the active photograph, including on narrow screens.
export function createAmenityPlayer() {
  const renderer = new WebGLRenderer({ powerPreference: "low-power", depth: false });
  const canvas = renderer.domElement;
  canvas.className = "pointer-events-none absolute inset-0 size-full";
  canvas.setAttribute("aria-hidden", "true");
  const uniforms = { photo: { value: new Texture() }, sceneId: { value: 0 }, time: { value: 0 } };
  const material = new ShaderMaterial({
    uniforms,
    fragmentShader,
    vertexShader: `
      varying vec2 uvPhoto;
      void main() {
        uvPhoto = uv;
        gl_Position = vec4(position.xy,0.,1.);
      }`,
  });
  const quad = new Mesh(new PlaneGeometry(2, 2), material);
  const camera = new Camera();
  let image: HTMLImageElement | undefined;
  let selected = "";
  let revision = 0;
  let frame = 0,
    last = 0;
  function stop() {
    cancelAnimationFrame(frame);
    revision++;
    last = 0;
    image = undefined;
    canvas.remove();
  }
  function render(now: number) {
    if (now - last >= 1000 / 30 - 1) {
      if (last) uniforms.time.value += Math.min(0.1, (now - last) / 1000);
      last = now;
      renderer.render(quad, camera);
    }
    frame = requestAnimationFrame(render);
  }
  function show(panel: HTMLElement) {
    const img = panel.querySelector("img");
    const scene = scenes.indexOf(panel.dataset.step ?? "");
    if (!img || scene < 0) return;
    const src = img.currentSrc || img.src;
    if (image === img && src === selected) return;
    stop();
    image = img;
    selected = src;
    const ticket = revision;
    // srcset reports density-corrected CSS sizes. Upload the selected file at its
    // actual pixel dimensions so WebGL allocates matching texture storage.
    const source = new Image();
    source.src = src;
    source
      .decode()
      .then(() => {
        if (revision !== ticket) return;
        const width = Math.min(
          1920,
          Math.ceil(Math.max(img.clientWidth, (img.clientHeight * 16) / 9) * Math.min(devicePixelRatio, 2)),
        );
        renderer.setSize(width, Math.round((width * 9) / 16), false);
        uniforms.photo.value.dispose();
        uniforms.photo.value = new Texture(source);
        uniforms.photo.value.needsUpdate = true;
        uniforms.sceneId.value = scene;
        renderer.render(quad, camera);
        img.after(canvas);
        frame = requestAnimationFrame(render);
      })
      .catch(() => {
        if (revision === ticket) stop();
      });
  }
  function dispose() {
    canvas.removeEventListener("webglcontextlost", stop);
    stop();
    uniforms.photo.value.dispose();
    material.dispose();
    quad.geometry.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }
  canvas.addEventListener("webglcontextlost", stop);
  return { show, stop, dispose };
}
