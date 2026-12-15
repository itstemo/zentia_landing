import {
  AmbientLight,
  Color,
  Float32BufferAttribute,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  Frustum,
  Matrix4,
  Sphere,
  type PerspectiveCamera,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Scene,
  Shape,
  Vector3,
} from "three";

export type Interior = "ceiba" | "chaka" | "chakaKitchen" | "bed";
// Measured in the original 1774×887 camera coordinates, independent of the
// texture resolution. Swap this registration when replacing a panorama.
const rooms = {
  ceiba: {
    x: 882,
    y: 316,
    radius: 0.55,
    rpm: 40,
    bounds: [813, 951, 288, 332],
    side: [795, 957],
    plant: [1588, 546, 27],
  },
  chaka: {
    x: 887,
    y: 103,
    radius: 0.56,
    rpm: 35,
    bounds: [667, 1082, 24, 168],
    side: [644, 1100],
    plant: [1549, 344, 70],
  },
  // The same lounge seen from behind the dining table.
  chakaKitchen: {
    x: 280,
    y: 344,
    radius: 0.71,
    rpm: 35,
    bounds: [218, 359, 312, 365],
    side: [213, 362],
    plant: [217, 483, 22],
  },
  bed: {
    x: 892,
    y: 223,
    radius: 0.58,
    rpm: 37,
    bounds: [764, 1018, 75, 283],
    side: [750, 1030],
    plant: [1465, 365, 67],
  },
} as const;
const rad = Math.PI / 887;
function ray(x: number, y: number) {
  const yaw = (x - 887) * rad,
    pitch = (443.5 - y) * rad;
  return new Vector3(Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch), Math.sin(yaw) * Math.cos(pitch));
}

export function atmosphere(scene: Scene, map: MeshBasicMaterial, id: Interior) {
  const kitchen = id === "chakaKitchen";
  const { x, y, radius, rpm, bounds, side, plant } = rooms[id];
  const group = new Group(),
    rotor = new Group();
  scene.add(group);
  const center = ray(x, y);
  group.position.copy(center.multiplyScalar(1 / center.y));
  const sunlight = new DirectionalLight(0xfff4e3, 2.3);
  sunlight.position.set(-2, -1, 1);
  scene.add(sunlight, new AmbientLight(0xfff6ea, 1.55));
  const dark = new MeshStandardMaterial({ color: 0x231b17, roughness: 0.56, metalness: 0.3 });
  const lamp = new MeshBasicMaterial({ color: id === "bed" ? 0xdfd4c0 : 0xfffaf1 });
  function part(
    top: number,
    bottom: number,
    h: number,
    dy: number,
    mat: MeshStandardMaterial | MeshBasicMaterial = dark,
  ) {
    const mesh = new Mesh(new CylinderGeometry(top, bottom, h, 48), mat);
    mesh.position.y = dy;
    group.add(mesh);
  }
  part(0.025, 0.025, 0.12, 0.07);
  part(0.09, 0.038, 0.045, 0.134);
  part(0.066, 0.09, 0.069, 0.008);
  part(0.079, 0.072, 0.018, -0.034, lamp);
  group.add(rotor);
  const blade = new Shape();
  blade.moveTo(0.05, -0.023);
  blade.bezierCurveTo(0.19, -0.04, 0.37, -0.067, radius - 0.014, -0.051);
  blade.quadraticCurveTo(radius, -0.05, radius, -0.036);
  blade.lineTo(radius, 0.035);
  blade.quadraticCurveTo(radius, 0.05, radius - 0.023, 0.05);
  blade.bezierCurveTo(0.36, 0.029, 0.18, 0.009, 0.05, 0.026);
  const airfoil = new ExtrudeGeometry(blade, {
    depth: 0.008,
    bevelSegments: 2,
    bevelSize: 0.003,
    bevelThickness: 0.002,
  });
  airfoil.rotateX(Math.PI / 2 + 0.12);
  for (let i = 0; i < 3; i++) {
    const arm = new Mesh(airfoil, dark);
    arm.rotation.y = (2 * Math.PI * i) / 3;
    rotor.add(arm);
  }

  // Individual cupped leaf surfaces anchored at the stems on the panorama.
  const [px, py, length] = plant;
  const leaves = new Group();
  scene.add(leaves);
  const leafMaterial = new MeshStandardMaterial({ side: DoubleSide, vertexColors: true, roughness: 0.71 });
  const leaf = new PlaneGeometry(1, 1, 4, 12);
  const pos = leaf.attributes.position;
  const colors = [];
  for (let i = 0; i < pos.count; i++) {
    const s = pos.getX(i) * 2,
      t = pos.getY(i) + 0.5;
    const width = Math.pow(Math.sin(t * Math.PI), 0.72);
    pos.setXYZ(
      i,
      s * width * (id === "bed" ? 0.052 : 0.155),
      t,
      0.14 * Math.sin(t * Math.PI) + Math.abs(s) * 0.042 * width,
    );
    const c = new Color(id === "ceiba" ? 0x505427 : 0x435020).multiplyScalar(
      (0.52 + t * 0.45) * (s === 0 ? 1.35 : s > 0 ? 0.86 : 1),
    );
    colors.push(c.r, c.g, c.b);
  }
  leaf.setAttribute("color", new Float32BufferAttribute(colors, 3));
  leaf.computeVertexNormals();
  // Fronds have separate pivots so the tips can move while the pot stays still.
  const stems = [[px, py, length, 0]];
  if (id === "bed") stems.push([1538, 397, 48, -0.98], [1456, 440, 43, 0.46]);
  if (id === "chaka") stems.push([1554, 469, 52, 0.18], [1544, 554, 37, 0.3]);
  for (const [sx, sy, size, angle] of stems) {
    for (let i = 0; i < 8; i++) {
      const mesh = new Mesh(leaf, leafMaterial);
      const offset = id === "bed" ? Math.floor(i / 2) * 9 : 0;
      mesh.position.copy(ray(sx - offset, sy - 1.6 * offset).multiplyScalar(3));
      mesh.lookAt(0, 0, 0);
      mesh.rotateZ(angle + (id === "bed" ? (i % 2 === 0 ? 1.61 : -0.79) + i * 0.041 : 2.85 - i * 0.34));
      mesh.scale.setScalar(size * rad * 3 * (0.64 + 0.28 * Math.sin(i * 4)));
      leaves.add(mesh);
    }
  }
  const rest = leaves.children.map((o) => o.quaternion.clone());
  const time = { value: 0 };
  // Occlude the baked rotor against the ceiling. The edge samples follow
  // its illumination falloff and leave the cabinets and downlights untouched.
  map.customProgramCacheKey = () => id;
  map.onBeforeCompile = (shader) => {
    shader.uniforms.seconds = time;
    shader.fragmentShader =
      "uniform float seconds;\n" +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `
    #include <map_fragment>
    vec2 p=vec2(vMapUv.x,1.-vMapUv.y)*vec2(1774.,887.);
    vec4 box=vec4(${bounds.join(",")});
    if(p.x>box.x && p.x<box.y && p.y>box.z && p.y<box.w){
      vec2 sides=vec2(${side.join(",")});
      vec3 a=texture2D(map,vec2(sides.x/1774.,vMapUv.y)).rgb;
      vec3 b=texture2D(map,vec2(sides.y/1774.,vMapUv.y)).rgb;
      vec3 ceiling=mix(a,b,(p.x-sides.x)/(sides.y-sides.x));
      vec2 margin=min(p-vec2(box.x,box.z),vec2(box.y,box.w)-p);
      float edge=min(margin.x,margin.y);
      float feather=smoothstep(0.,${id === "ceiba" || kitchen ? "12." : "38."},edge);
      // Cover dark blade pixels right to their tips, feather the larger
      // illumination correction across the surrounding ceiling.
      float ratio=diffuseColor.g/max(ceiling.g,.001);
      float blade=1.-smoothstep(.56,.96,ratio);
      float light=smoothstep(1.08,1.38,ratio);
      float mask=max(feather,smoothstep(0.,3.,edge)*max(blade,light));
      ${
        id === "bed"
          ? `
      // Mask the antialiased outline of the original rear blades too.
      vec2 offset=vec2(abs(p.x-892.),p.y-225.);
      float distanceToBlade=length(offset-vec2(114.,44.)*clamp(dot(offset,vec2(114.,44.))/14932.,0.,1.));
      mask=max(mask,(1.-smoothstep(17.,36.,distanceToBlade))*smoothstep(0.,3.,edge));
      `
          : ""
      }
      float shadow=exp(-length((p-vec2(${x},${y}))/vec2(${id === "ceiba" || kitchen ? "52.,18." : "120.,80."})));
      diffuseColor.rgb=mix(diffuseColor.rgb,ceiling*(1.-.24*shadow),mask);
    }
    ${
      id === "ceiba"
        ? ""
        : `
    // Follow the curved bottom edge of the wall unit in spherical space.
    float u=${kitchen ? "(p.x-130.)/34." : id === "bed" ? "(p.x-469.)/141." : "(p.x-1228.)/178."};
    float v=(p.y-(${kitchen ? "364.+15.*u" : id === "bed" ? "189.+48.*u+19.*u*u" : "272.-60.*u+23.*u*u"})) * ${kitchen ? "3.8" : "1."};
    if(u>0. && u<1. && v>0. && v<15.){
      float gap=6.+3.2*sin(seconds*.68);
      float w=smoothstep(0.,.015,min(u,1.-u));
      float slot=smoothstep(0.,1.3,v)*(1.-smoothstep(gap-1.,gap+1.,v));
      diffuseColor.rgb*=1.-.82*w*slot;
      diffuseColor.rgb+=.055*w*exp(-pow(abs(v-gap-1.),2.));
    }
    float d=distance(p,vec2(${kitchen ? "132.,360." : id === "bed" ? "475.,181." : "1396.,226."}));
    diffuseColor.rgb+=vec3(.18,.65,.38)*exp(-d*d*.64);
    `
    }
  `,
      );
  };
  function advance(t: number) {
    time.value = t;
    rotor.rotation.y = 0.32 + (t * rpm * Math.PI) / 30;
    leaves.children.forEach((mesh, i) => {
      const flow = Math.sin(t * 1.48 + i * 0.37) + 0.45 * Math.sin(t * 2.45 + i);
      mesh.quaternion.copy(rest[i]);
      mesh.rotateZ(flow * 0.065);
      mesh.rotateX(0.2 * flow);
    });
  }
  function dispose() {
    for (const root of [group, leaves])
      root.traverse((o) => {
        if (o instanceof Mesh) o.geometry.dispose();
      });
    dark.dispose();
    lamp.dispose();
    leafMaterial.dispose();
  }
  const bounds3D = [
    new Sphere(group.position, radius + 0.025),
    ...stems.map(([sx, sy, size]) => new Sphere(ray(sx, sy).multiplyScalar(3), size * rad * 3 + 0.15)),
  ];
  if (id !== "ceiba")
    bounds3D.push(new Sphere(kitchen ? ray(147, 369) : id === "bed" ? ray(540, 222) : ray(1317, 252), 0.36));
  const frustum = new Frustum(),
    view = new Matrix4();
  function visible(camera: PerspectiveCamera) {
    frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    return bounds3D.some((s) => frustum.intersectsSphere(s));
  }
  return { advance, dispose, visible };
}
