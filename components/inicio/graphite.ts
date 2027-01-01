// BodyParts3D derivative. See public/3d/graphite.txt for provenance and format.
const V = 41207, F = 66781;
const indexOffset = 9 * V + 1;
const highlights: Record<string, number[]> = {
  push: [1, 3, 5], pull: [2, 4], pernas: [9, 10, 11],
  superior: [1, 2, 3, 4, 5], inferior: [8, 9, 10], descanso: [],
};

export function geometry(data: ArrayBuffer, workout: string) {
  if (data.byteLength !== indexOffset + F * 6) throw Error('Invalid figure length');
  const bytes = new DataView(data);
  const positions = new Float32Array(V * 3);
  const normals = new Float32Array(V * 3);
  const material = new Float32Array(V * 3);
  const indices = new Uint16Array(F * 3);
  const groups = highlights[workout] ?? [];
  for (let i = 0; i < V * 3; i++) positions[i] = bytes.getInt16(i * 2, true) / 32000;
  for (let i = 0; i < V; i++) {
    material[i * 3] = groups.includes(bytes.getUint8(6 * V + i)) ? 1 : 0;
    material[i * 3 + 1] = bytes.getUint8(7 * V + i) / 255;
    material[i * 3 + 2] = bytes.getUint8(8 * V + i) / 255;
  }
  for (let i = 0; i < indices.length; i++) {
    const v = bytes.getUint16(indexOffset + i * 2, true);
    if (v >= V) throw Error('Invalid triangle');
    indices[i] = v;
  }
  // Area-weighted vertex normals, calculated once, not per frame.
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i] * 3, b = indices[i+1] * 3, c = indices[i+2] * 3;
    const ux = positions[b]-positions[a], uy = positions[b+1]-positions[a+1], uz = positions[b+2]-positions[a+2];
    const vx = positions[c]-positions[a], vy = positions[c+1]-positions[a+1], vz = positions[c+2]-positions[a+2];
    for (const j of [a,b,c]) {
      normals[j] += uy*vz - uz*vy;
      normals[j+1] += uz*vx - ux*vz;
      normals[j+2] += ux*vy - uy*vx;
    }
  }
  return { positions, normals, material, indices };
}

const vertex = `
attribute vec3 point, normal, surface;
uniform vec2 turn;
uniform float aspect;
varying vec3 n, paint;
vec3 rotate(vec3 p) {
  return vec3(dot(turn, p.xy), p.z, dot(vec2(turn.y,-turn.x),p.xy));
}
void main() {
  vec3 p = rotate(point);
  gl_Position = vec4(p.x * aspect, p.y, -p.z, 1.035);
  n = rotate(normalize(normal));
  paint = surface;
}`;

const fragment = `
precision mediump float;
varying vec3 n, paint;
void main() {
  vec3 v = normalize(n);
  if (v.z < 0.) v = -v;
  float key = max(dot(v, normalize(vec3(-.45,.72,.55))), 0.);
  float rim = pow(1.-clamp(v.z,0.,1.), 3.);
  float gloss = pow(max(dot(v, normalize(vec3(-.35,.5,.86))),0.), 16.);
  vec3 graphite = vec3(.155,.177,.208) * (.7 + 1.22*key) + .14*gloss;
  vec3 blue = mix(vec3(.086,.553,.792)*(.52+.52*key), vec3(.322,.741,.910), gloss);
  vec3 color = mix(graphite,blue,smoothstep(.35,.65,paint.x));
  color = (color + rim*vec3(.18,.21,.26)) * paint.y;
  // The seam mask is darkest at zero. Apply after lighting both materials.
  gl_FragColor = vec4(mix(vec3(.016,.021,.028),color,smoothstep(.01,.28,paint.z)),1.);
}`;

export function renderer(canvas: HTMLCanvasElement, data: ArrayBuffer, workout: string) {
  const gl = canvas.getContext('webgl', { antialias:true, alpha:true });
  if (!gl) throw Error('WebGL unavailable');
  const mesh = geometry(data,workout);
  const program = gl.createProgram();
  if (!program) throw Error('No program');
  const buffers: WebGLBuffer[] = [];
  const dispose = () => {
    buffers.forEach(b => gl.deleteBuffer(b));
    gl.useProgram(null);
    gl.deleteProgram(program);
  };
  try {
    for (const [type,source] of [[gl.VERTEX_SHADER, vertex],[gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw Error('No shader');
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error('Shader link failed');
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    for (const [name,values] of Object.entries({point:mesh.positions, normal:mesh.normals, surface:mesh.material, indices:mesh.indices})) {
      const target = name === 'indices' ? gl.ELEMENT_ARRAY_BUFFER : gl.ARRAY_BUFFER;
      const buffer = gl.createBuffer();
      if (!buffer) throw Error('No buffer');
      buffers.push(buffer);
      gl.bindBuffer(target,buffer);
      gl.bufferData(target,values,gl.STATIC_DRAW);
      if (target === gl.ARRAY_BUFFER) {
        const id = gl.getAttribLocation(program,name);
        gl.enableVertexAttribArray(id);
        gl.vertexAttribPointer(id,3,gl.FLOAT,false,0,0);
      }
    }
    const aspect = gl.getUniformLocation(program,'aspect');
    const turn = gl.getUniformLocation(program,'turn');
    function draw(angle: number) {
      const scale = Math.min(3,Math.max(2,window.devicePixelRatio));
      const w = Math.round(canvas.clientWidth*scale), h = Math.round(canvas.clientHeight*scale);
      if (!w || !h) return;
      if (w !== canvas.width || h !== canvas.height) {
        canvas.width = w;
        canvas.height = h;
      }
      gl!.viewport(0,0,w,h);
      gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
      gl!.uniform1f(aspect,Math.min(2.5,h/w));
      gl!.uniform2f(turn,Math.cos(angle),-Math.sin(angle));
      gl!.drawElements(gl!.TRIANGLES,mesh.indices.length,gl!.UNSIGNED_SHORT,0);
    }
    return { draw, dispose };
  } catch (error) {
    dispose();
    throw error;
  }
}
