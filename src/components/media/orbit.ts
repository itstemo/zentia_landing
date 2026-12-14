import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { asset } from "@/lib/asset";

// Fit to Vista Aerea using facade corners, floor heights and the roofline.
// Reference image coordinates are 760 x 428. The GLB origin is (33,16.5) m.
const focal = 1008.15,
  yaw = 0.48846;
const eye = new T.Vector3(37.092, 14.525, 69.465);
const axis = eye.clone().addScaledVector(new T.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)), 72);

export async function mountOrbit(section: HTMLElement, image: HTMLImageElement, canvas: HTMLCanvasElement) {
  const [{ scene }] = await Promise.all([new GLTFLoader().loadAsync(asset("/models/zentia.glb")), image.decode()]);
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  const texture = await new T.TextureLoader().loadAsync(image.currentSrc || image.src);
  texture.needsUpdate = true;
  texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const original = new T.PerspectiveCamera(T.MathUtils.radToDeg(2 * Math.atan(214 / focal)), 760 / 428, 0.5, 500);
  original.position.copy(eye);
  original.rotation.y = yaw;
  original.projectionMatrix.elements[9] = 1 / 214;
  original.updateMatrixWorld();
  const projection = new T.Matrix4().multiplyMatrices(original.projectionMatrix, original.matrixWorldInverse);
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { photo: { value: texture }, projector: { value: projection } },
    vertexShader: `
      uniform mat4 projector;
      varying vec4 source;
      void main(){
        source = projector * modelMatrix * vec4(position,1.);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      uniform sampler2D photo;
      varying vec4 source;
      void main(){
        vec2 uv = source.xy/source.w*.5+.5;
        gl_FragColor=vec4(texture2D(photo,uv).rgb,1.);
      }`,
  });
  scene.traverse((obj) => {
    if (obj instanceof T.Mesh) {
      obj.material.dispose();
      obj.material = material;
    }
  });

  // Continuous backing behind recessed windows and beyond the silhouette.
  // The two central planes follow the axes of the SketchUp shell.
  const profile = [
    [-110, 8.15],
    [-16.2, 8.15],
    [16.1, 8.15],
    [16.1, -8.7],
    [50, -56],
  ];
  const vertices = profile.flatMap(([x, z]) => [x, -35, z, x, 55, z]);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(
    profile.slice(1).flatMap((_, i) => {
      const k = 2 * i;
      return [k, k + 1, k + 2, k + 2, k + 1, k + 3];
    }),
  );
  scene.add(new T.Mesh(geometry, material));
  const camera = new T.PerspectiveCamera(30, 1, 0.5, 500);
  let raf = 0,
    last = -1,
    w = 0,
    h = 0;
  function draw() {
    raf = 0;
    const rect = section.getBoundingClientRect();
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    if (!width || !height || rect.bottom < 0) return;
    const p = T.MathUtils.smoothstep(-rect.top, 0, rect.height - window.innerHeight);
    if (last === p && width === w && height === h) return;
    if (width !== w || height !== h) {
      w = width;
      h = height;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7, Math.sqrt(2500000 / (w * h))));
      renderer.setSize(w, h, false);
    }
    last = p;
    const angle = yaw + p * 0.235;
    const radius = 72 - 7 * p;
    camera.position.set(axis.x + Math.sin(angle) * radius, eye.y, axis.z + Math.cos(angle) * radius);
    camera.rotation.y = angle;
    camera.aspect = w / h;
    const scale = Math.max(w / 760, h / 428) * (1 + 0.1 * p);
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan(h / (2 * focal * scale)));
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[9] = (2 * scale) / h;
    camera.projectionMatrix.elements[8] = 0.07 * p;
    renderer.render(scene, camera);
    canvas.style.opacity = "1";
  }
  const queue = () => {
    if (!raf) raf = requestAnimationFrame(draw);
  };
  const observer = new ResizeObserver(queue);
  observer.observe(canvas);
  addEventListener("scroll", queue, { passive: true });
  const hide = () => {
    canvas.style.opacity = "0";
  };
  canvas.addEventListener("webglcontextlost", hide);
  draw();
  return () => {
    cancelAnimationFrame(raf);
    removeEventListener("scroll", queue);
    observer.disconnect();
    canvas.removeEventListener("webglcontextlost", hide);
    hide();
    scene.traverse((obj) => {
      if (obj instanceof T.Mesh) obj.geometry.dispose();
    });
    texture.dispose();
    material.dispose();
    renderer.dispose();
  };
}
