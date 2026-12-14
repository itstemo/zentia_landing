// WebGL port of bloc97's MIT-licensed 2x CNN. The original weights and
// license are in Anime4K_Upscale_CNN_x2_S.glsl, from github.com/bloc97/Anime4K.
// Evaluate once per room, never in the camera's frame loop.
import {
  HalfFloatType,
  LinearFilter,
  Mesh,
  NearestFilter,
  OrthographicCamera,
  PlaneGeometry,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import source from "./Anime4K_Upscale_CNN_x2_S.glsl?raw";

const passes = source
  .split("//!DESC")
  .slice(1, 5)
  .map((pass) => pass.slice(pass.indexOf("#define")).replace(/\w+_texOff/g, "sampleOffset"));
const vertexShader = "varying vec2 coord; void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}";
const header = `
varying vec2 coord;
uniform sampler2D inputMap;
uniform sampler2D base;
uniform vec2 stepUV;
`;

// Reassemble the four subpixels, using the source for the color signal.
// A small, clamped unsharp mask restores contrast lost to linear filtering.
const resolve =
  header +
  `
void main(){
  vec2 pixel=coord/stepUV;
  vec2 center=(floor(pixel)+.5)*stepUV;
  ivec2 part=ivec2(fract(pixel)*2.);
  float detail=texture2D(inputMap,center)[2*part.y+part.x];
  vec3 rgb=sRGBTransferOETF(texture2D(base,coord)).rgb;
  vec2 dx=vec2(stepUV.x,0.),dy=vec2(0.,stepUV.y);
  vec4 mean=.25*(texture2D(base,coord-dx)+texture2D(base,coord+dx)+texture2D(base,coord-dy)+texture2D(base,coord+dy));
  vec3 edge=clamp(rgb-sRGBTransferOETF(mean).rgb,-.075,.075);
  gl_FragColor=sRGBTransferEOTF(vec4(clamp(rgb+detail+.45*edge,0.,1.),1.));
}`;

export function enhance(renderer: WebGLRenderer, base: Texture) {
  const { width: w, height: h } = base.image as HTMLImageElement;
  if (
    !renderer.extensions.has("EXT_color_buffer_float") ||
    2 * w > renderer.capabilities.maxTextureSize ||
    w * h > 2000000
  )
    return;
  const buffer = () =>
    new WebGLRenderTarget(w, h, {
      type: HalfFloatType,
      magFilter: NearestFilter,
      minFilter: NearestFilter,
      depthBuffer: false,
    });
  const scratch = [buffer(), buffer()];
  const output = new WebGLRenderTarget(w * 2, h * 2, {
    colorSpace: SRGBColorSpace,
    depthBuffer: false,
    minFilter: LinearFilter,
  });
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new PlaneGeometry(2, 2);
  let inputMap = base;
  try {
    for (let i = 0; i <= passes.length; i++) {
      const target = i === passes.length ? output : scratch[i % 2];
      const fragmentShader =
        target === output
          ? resolve
          : header +
            "vec4 sampleOffset(vec2 offset){vec4 v=texture2D(inputMap,coord+offset*stepUV);return " +
            (i === 0 ? "sRGBTransferOETF(v)" : "v") +
            ";}\n" +
            passes[i] +
            "\nvoid main(){gl_FragColor=hook();}";
      const material = new ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: { base: { value: base }, inputMap: { value: inputMap }, stepUV: { value: [1 / w, 1 / h] } },
      });
      renderer.setRenderTarget(target);
      renderer.render(new Mesh(quad, material), camera);
      material.dispose();
      inputMap = target.texture;
    }
    return output;
  } catch {
    output.dispose();
  } finally {
    renderer.setRenderTarget(null);
    scratch.forEach((t) => t.dispose());
    quad.dispose();
  }
}
