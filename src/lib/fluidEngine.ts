/**
 * Lightweight, 60fps WebGL2 2D Navier-Stokes Fluid Simulation Engine.
 * Runs ping-pong FBO advection, curl/vorticity confinement, divergence,
 * Jacobi pressure solve, and gradient subtraction on the GPU.
 */

export interface FluidConfig {
  simResolution?: number;
  dyeResolution?: number;
  velocityDissipation?: number;
  dyeDissipation?: number;
  curl?: number;
  pressureIterations?: number;
  splatRadius?: number;
  splatForce?: number;
  aspectRatio?: number;
}

interface FBO {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
}

interface DoubleFBO {
  width: number;
  height: number;
  read: FBO;
  write: FBO;
  swap: () => void;
}

const BASE_VERT = `#version 300 es
precision highp float;
in vec2 aPosition;
out vec2 vUv;
out vec2 vL;
out vec2 vR;
out vec2 vT;
out vec2 vB;
uniform vec2 texelSize;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const SPLAT_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uTarget;
uniform float aspectRatio;
uniform vec3 color;
uniform vec2 point;
uniform float radius;
uniform float maxVal;
void main() {
  vec2 p = vUv - point;
  p.x *= aspectRatio;
  float splat = exp(-dot(p, p) / radius);
  vec3 base = texture(uTarget, vUv).xyz;
  vec3 nextVal = base + splat * color;
  if (maxVal > 0.0) {
    nextVal = min(nextVal, vec3(maxVal));
  }
  fragColor = vec4(nextVal, 1.0);
}`;

const ADVECTION_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 texelSize;
uniform float dt;
uniform float dissipation;
void main() {
  vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * texelSize;
  vec4 result = dissipation * texture(uSource, coord);
  fragColor = vec4(result.rgb, 1.0);
}`;

const CURL_FRAG = `#version 300 es
precision highp float;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 fragColor;
uniform sampler2D uVelocity;
void main() {
  float L = texture(uVelocity, vL).y;
  float R = texture(uVelocity, vR).y;
  float T = texture(uVelocity, vT).x;
  float B = texture(uVelocity, vB).x;
  float vorticity = R - L - T + B;
  fragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
}`;

const VORTICITY_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 fragColor;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float curl;
uniform float dt;
void main() {
  float L = texture(uCurl, vL).x;
  float R = texture(uCurl, vR).x;
  float T = texture(uCurl, vT).x;
  float B = texture(uCurl, vB).x;
  float C = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curl * C;
  force.y *= -1.0;
  vec2 vel = texture(uVelocity, vUv).xy;
  vel += force * dt;
  vel = min(max(vel, -1000.0), 1000.0);
  fragColor = vec4(vel, 0.0, 1.0);
}`;

const DIVERGENCE_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 fragColor;
uniform sampler2D uVelocity;
void main() {
  float L = texture(uVelocity, vL).x;
  float R = texture(uVelocity, vR).x;
  float T = texture(uVelocity, vT).y;
  float B = texture(uVelocity, vB).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) L = -C.x;
  if (vR.x > 1.0) R = -C.x;
  if (vT.y > 1.0) T = -C.y;
  if (vB.y < 0.0) B = -C.y;
  float div = 0.5 * (R - L + T - B);
  fragColor = vec4(div, 0.0, 0.0, 1.0);
}`;

const CLEAR_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uTexture;
uniform float value;
void main() {
  fragColor = value * texture(uTexture, vUv);
}`;

const PRESSURE_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 fragColor;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
void main() {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  float divergence = texture(uDivergence, vUv).x;
  float pressure = (L + R + B + T - divergence) * 0.25;
  fragColor = vec4(pressure, 0.0, 0.0, 1.0);
}`;

const GRADIENT_SUB_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 fragColor;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
void main() {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  vec2 vel = texture(uVelocity, vUv).xy;
  vel.xy -= vec2(R - L, T - B);
  fragColor = vec4(vel, 0.0, 1.0);
}`;

export class FluidSim {
  public gl: WebGL2RenderingContext;
  private quadVAO: WebGLVertexArrayObject;
  private quadVBO: WebGLBuffer;
  private programs: Record<string, WebGLProgram> = {};
  public velocity: DoubleFBO;
  public dye: DoubleFBO;
  private curlFBO: FBO;
  private divergenceFBO: FBO;
  private pressure: DoubleFBO;
  private config: Required<FluidConfig>;

  private constructor(
    gl: WebGL2RenderingContext,
    config: Required<FluidConfig>
  ) {
    this.gl = gl;
    this.config = config;

    // Enable float/half-float FBO rendering
    gl.getExtension("EXT_color_buffer_float");
    gl.getExtension("EXT_color_buffer_half_float");
    gl.getExtension("OES_texture_float_linear");
    gl.getExtension("OES_texture_half_float_linear");

    // Fullscreen quad
    const vao = gl.createVertexArray()!;
    const vbo = gl.createBuffer()!;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.quadVAO = vao;
    this.quadVBO = vbo;

    this.programs.splat = this.compileProgram(BASE_VERT, SPLAT_FRAG);
    this.programs.advect = this.compileProgram(BASE_VERT, ADVECTION_FRAG);
    this.programs.curl = this.compileProgram(BASE_VERT, CURL_FRAG);
    this.programs.vorticity = this.compileProgram(BASE_VERT, VORTICITY_FRAG);
    this.programs.divergence = this.compileProgram(BASE_VERT, DIVERGENCE_FRAG);
    this.programs.clear = this.compileProgram(BASE_VERT, CLEAR_FRAG);
    this.programs.pressure = this.compileProgram(BASE_VERT, PRESSURE_FRAG);
    this.programs.gradSub = this.compileProgram(BASE_VERT, GRADIENT_SUB_FRAG);

    const aspect = Math.max(0.35, config.aspectRatio ?? gl.canvas.width / Math.max(1, gl.canvas.height));
    const simW = Math.round(config.simResolution * (aspect > 1 ? aspect : 1));
    const simH = Math.round(config.simResolution * (aspect < 1 ? 1 / aspect : 1));
    const dyeW = Math.round(config.dyeResolution * (aspect > 1 ? aspect : 1));
    const dyeH = Math.round(config.dyeResolution * (aspect < 1 ? 1 / aspect : 1));

    const internalFmt = gl.RGBA16F;
    const type = gl.HALF_FLOAT;

    this.velocity = this.createDoubleFBO(simW, simH, internalFmt, gl.RGBA, type, gl.LINEAR);
    this.dye = this.createDoubleFBO(dyeW, dyeH, internalFmt, gl.RGBA, type, gl.LINEAR);
    this.curlFBO = this.createFBO(simW, simH, internalFmt, gl.RGBA, type, gl.NEAREST);
    this.divergenceFBO = this.createFBO(simW, simH, internalFmt, gl.RGBA, type, gl.NEAREST);
    this.pressure = this.createDoubleFBO(simW, simH, internalFmt, gl.RGBA, type, gl.NEAREST);
  }

  public static create(
    canvas: HTMLCanvasElement,
    config: FluidConfig = {}
  ): FluidSim | null {
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: false,
      antialias: true,
      depth: false,
      stencil: false,
    });
    if (!gl) return null;

    const ext = gl.getExtension("EXT_color_buffer_float");
    if (!ext) {
      // Check half-float extension fallback
      if (!gl.getExtension("EXT_color_buffer_half_float")) return null;
    }

    const fullConfig: Required<FluidConfig> = {
      simResolution: config.simResolution ?? 128,
      dyeResolution: config.dyeResolution ?? 384,
      velocityDissipation: config.velocityDissipation ?? 0.982,
      dyeDissipation: config.dyeDissipation ?? 0.966,
      curl: config.curl ?? 26,
      pressureIterations: config.pressureIterations ?? 14,
      splatRadius: config.splatRadius ?? 0.0022,
      splatForce: config.splatForce ?? 5500,
      aspectRatio: config.aspectRatio ?? canvas.width / Math.max(1, canvas.height),
    };

    try {
      const sim = new FluidSim(gl, fullConfig);
      // Verify FBO completeness
      gl.bindFramebuffer(gl.FRAMEBUFFER, sim.dye.read.fbo);
      const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      if (status !== gl.FRAMEBUFFER_COMPLETE) {
        sim.destroy();
        return null;
      }
      return sim;
    } catch {
      return null;
    }
  }

  public compileProgram(vertSrc: string, fragSrc: string): WebGLProgram {
    const gl = this.gl;
    const vs = gl.createShader(gl.VERTEX_SHADER)!;
    gl.shaderSource(vs, vertSrc);
    gl.compileShader(vs);
    if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(vs) || "VS compile error");
    }

    const fs = gl.createShader(gl.FRAGMENT_SHADER)!;
    gl.shaderSource(fs, fragSrc);
    gl.compileShader(fs);
    if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(fs) || "FS compile error");
    }

    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.bindAttribLocation(prog, 0, "aPosition");
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog) || "Link error");
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return prog;
  }

  private createFBO(
    w: number,
    h: number,
    internalFormat: number,
    format: number,
    type: number,
    filter: number
  ): FBO {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0);
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, format, type, null);

    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      texture,
      0
    );
    gl.viewport(0, 0, w, h);
    gl.clearColor(0.0, 0.0, 0.0, 0.0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    return { texture, fbo, width: w, height: h };
  }

  private createDoubleFBO(
    w: number,
    h: number,
    internalFormat: number,
    format: number,
    type: number,
    filter: number
  ): DoubleFBO {
    let fbo1 = this.createFBO(w, h, internalFormat, format, type, filter);
    let fbo2 = this.createFBO(w, h, internalFormat, format, type, filter);
    return {
      width: w,
      height: h,
      get read() {
        return fbo1;
      },
      get write() {
        return fbo2;
      },
      swap() {
        const tmp = fbo1;
        fbo1 = fbo2;
        fbo2 = tmp;
      },
    };
  }

  public bindQuad() {
    this.gl.bindVertexArray(this.quadVAO);
  }

  public blit(target: FBO | null) {
    const gl = this.gl;
    if (target == null) {
      gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    } else {
      gl.viewport(0, 0, target.width, target.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
    }
    gl.bindVertexArray(this.quadVAO);
    gl.drawArrays(gl.TRIANGLE_FAN, 0, 4);
  }

  public splat(x: number, y: number, dx: number, dy: number, intensity = 1.0) {
    const gl = this.gl;
    const prog = this.programs.splat;
    gl.useProgram(prog);

    const aspect = this.config.aspectRatio;

    // 1. Velocity splat
    gl.uniform1i(gl.getUniformLocation(prog, "uTarget"), 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.velocity.read.texture);
    gl.uniform1f(gl.getUniformLocation(prog, "aspectRatio"), aspect);
    gl.uniform2f(gl.getUniformLocation(prog, "point"), x, y);
    gl.uniform3f(
      gl.getUniformLocation(prog, "color"),
      dx * this.config.splatForce,
      dy * this.config.splatForce,
      0.0
    );
    gl.uniform1f(gl.getUniformLocation(prog, "radius"), this.config.splatRadius);
    gl.uniform1f(gl.getUniformLocation(prog, "maxVal"), 0.0);
    this.blit(this.velocity.write);
    this.velocity.swap();

    // 2. Dye density splat (clamped cleanly so fast sweeps never saturate)
    gl.bindTexture(gl.TEXTURE_2D, this.dye.read.texture);
    gl.uniform3f(
      gl.getUniformLocation(prog, "color"),
      intensity,
      intensity,
      intensity
    );
    gl.uniform1f(gl.getUniformLocation(prog, "radius"), this.config.splatRadius * 1.35);
    gl.uniform1f(gl.getUniformLocation(prog, "maxVal"), 1.0);
    this.blit(this.dye.write);
    this.dye.swap();
  }

  public step(dt: number) {
    const gl = this.gl;
    gl.disable(gl.BLEND);

    const simTexelX = 1.0 / this.velocity.width;
    const simTexelY = 1.0 / this.velocity.height;

    // 1. Curl
    const curlProg = this.programs.curl;
    gl.useProgram(curlProg);
    gl.uniform2f(gl.getUniformLocation(curlProg, "texelSize"), simTexelX, simTexelY);
    gl.uniform1i(gl.getUniformLocation(curlProg, "uVelocity"), 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.velocity.read.texture);
    this.blit(this.curlFBO);

    // 2. Vorticity confinement
    const vortProg = this.programs.vorticity;
    gl.useProgram(vortProg);
    gl.uniform2f(gl.getUniformLocation(vortProg, "texelSize"), simTexelX, simTexelY);
    gl.uniform1i(gl.getUniformLocation(vortProg, "uVelocity"), 0);
    gl.uniform1i(gl.getUniformLocation(vortProg, "uCurl"), 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.velocity.read.texture);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.curlFBO.texture);
    gl.uniform1f(gl.getUniformLocation(vortProg, "curl"), this.config.curl);
    gl.uniform1f(gl.getUniformLocation(vortProg, "dt"), dt);
    this.blit(this.velocity.write);
    this.velocity.swap();

    // 3. Divergence
    const divProg = this.programs.divergence;
    gl.useProgram(divProg);
    gl.uniform2f(gl.getUniformLocation(divProg, "texelSize"), simTexelX, simTexelY);
    gl.uniform1i(gl.getUniformLocation(divProg, "uVelocity"), 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.velocity.read.texture);
    this.blit(this.divergenceFBO);

    // 4. Clear pressure slightly
    const clearProg = this.programs.clear;
    gl.useProgram(clearProg);
    gl.uniform1i(gl.getUniformLocation(clearProg, "uTexture"), 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.pressure.read.texture);
    gl.uniform1f(gl.getUniformLocation(clearProg, "value"), 0.8);
    this.blit(this.pressure.write);
    this.pressure.swap();

    // 5. Pressure Jacobi iterations
    const pressProg = this.programs.pressure;
    gl.useProgram(pressProg);
    gl.uniform2f(gl.getUniformLocation(pressProg, "texelSize"), simTexelX, simTexelY);
    gl.uniform1i(gl.getUniformLocation(pressProg, "uDivergence"), 1);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.divergenceFBO.texture);
    gl.uniform1i(gl.getUniformLocation(pressProg, "uPressure"), 0);
    for (let i = 0; i < this.config.pressureIterations; i++) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.pressure.read.texture);
      this.blit(this.pressure.write);
      this.pressure.swap();
    }

    // 6. Gradient subtraction
    const gradProg = this.programs.gradSub;
    gl.useProgram(gradProg);
    gl.uniform2f(gl.getUniformLocation(gradProg, "texelSize"), simTexelX, simTexelY);
    gl.uniform1i(gl.getUniformLocation(gradProg, "uPressure"), 0);
    gl.uniform1i(gl.getUniformLocation(gradProg, "uVelocity"), 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.pressure.read.texture);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.velocity.read.texture);
    this.blit(this.velocity.write);
    this.velocity.swap();

    // 7. Advect velocity
    const advProg = this.programs.advect;
    gl.useProgram(advProg);
    gl.uniform2f(gl.getUniformLocation(advProg, "texelSize"), simTexelX, simTexelY);
    gl.uniform1i(gl.getUniformLocation(advProg, "uVelocity"), 0);
    gl.uniform1i(gl.getUniformLocation(advProg, "uSource"), 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.velocity.read.texture);
    gl.uniform1f(gl.getUniformLocation(advProg, "dt"), dt);
    gl.uniform1f(gl.getUniformLocation(advProg, "dissipation"), this.config.velocityDissipation);
    this.blit(this.velocity.write);
    this.velocity.swap();

    // 8. Advect dye
    gl.uniform2f(gl.getUniformLocation(advProg, "texelSize"), simTexelX, simTexelY);
    gl.uniform1i(gl.getUniformLocation(advProg, "uVelocity"), 0);
    gl.uniform1i(gl.getUniformLocation(advProg, "uSource"), 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.velocity.read.texture);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.dye.read.texture);
    gl.uniform1f(gl.getUniformLocation(advProg, "dissipation"), this.config.dyeDissipation);
    this.blit(this.dye.write);
    this.dye.swap();
  }

  public destroy() {
    const gl = this.gl;
    for (const p of Object.values(this.programs)) gl.deleteProgram(p);
    gl.deleteBuffer(this.quadVBO);
    gl.deleteVertexArray(this.quadVAO);
    [
      this.velocity.read,
      this.velocity.write,
      this.dye.read,
      this.dye.write,
      this.curlFBO,
      this.divergenceFBO,
      this.pressure.read,
      this.pressure.write,
    ].forEach((f) => {
      gl.deleteFramebuffer(f.fbo);
      gl.deleteTexture(f.texture);
    });
  }
}
