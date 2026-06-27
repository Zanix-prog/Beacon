'use client'

import { useEffect, useRef } from 'react'

interface GrainientProps {
  color1?: string
  color2?: string
  color3?: string
  timeSpeed?: number
  warpStrength?: number
  warpFrequency?: number
  warpSpeed?: number
  warpAmplitude?: number
  rotationAmount?: number
  grainAmount?: number
  grainScale?: number
  contrast?: number
  gamma?: number
  saturation?: number
  className?: string
  style?: React.CSSProperties
  opacity?: number
}

function parseHex(c: string): [number, number, number] {
  const h = c.replace('#', '')
  return [
    parseInt(h.slice(0, 2), 16) / 255,
    parseInt(h.slice(2, 4), 16) / 255,
    parseInt(h.slice(4, 6), 16) / 255,
  ]
}

const vertexSrc = `#version 300 es
in vec2 a_position;
out vec2 vUv;
void main() {
  vUv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`

function fragmentSrc(): string {
  return `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;
uniform float uTime;
uniform float uWarpStrength;
uniform float uWarpFreq;
uniform float uWarpSpeed;
uniform float uWarpAmp;
uniform float uRotation;
uniform float uGrainAmt;
uniform float uGrainScale;
uniform float uContrast;
uniform float uGamma;
uniform float uSaturation;
uniform float uAspect;

vec2 random2(vec2 p) {
  return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453);
}

float surflet(vec2 p, vec2 grid) {
  vec2 t = abs(p - grid);
  vec2 u = 1.0 - 6.0 * pow(t, vec2(5.0)) + 15.0 * pow(t, vec2(4.0)) - 10.0 * pow(t, vec2(3.0));
  vec2 g = 2.0 * random2(grid) - 1.0;
  return dot(g, p - grid) * u.x * u.y;
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = surflet(p, i);
  float b = surflet(p, i + vec2(1.0, 0.0));
  float c = surflet(p, i + vec2(0.0, 1.0));
  float d = surflet(p, i + vec2(1.0, 1.0));
  return a + b + c + d;
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  vec2 shift = vec2(100.0);
  float totalAmp = 0.0;
  for (int i = 0; i < 6; i++) {
    v += a * noise(p);
    totalAmp += a;
    p = p * 2.0 + shift;
    a *= 0.5;
  }
  return v / totalAmp;
}

vec2 domainWarp(vec2 p, float t) {
  float warpScale = 0.15;
  vec2 q = vec2(fbm(p + vec2(0.0, 0.0) + t * 0.05), fbm(p + vec2(5.2, 1.3) + t * 0.04));
  vec2 r = vec2(fbm(p + 4.0 * q + vec2(1.7, 9.2) + t * 0.03), fbm(p + 4.0 * q + vec2(8.3, 2.8) + t * 0.035));
  return r * warpScale;
}

void main() {
  vec2 uv = vUv;
  uv.x *= uAspect;

  float t = uTime * 0.08;

  vec2 center = vec2(0.5 * uAspect, 0.5);
  vec2 dir = uv - center;

  float rotAngle = uRotation * 0.01745;
  float noiseRot = fbm(vec2(t * 0.15)) * 2.0 - 1.0;
  float ct = cos(rotAngle * (1.0 + noiseRot * 0.3));
  float st = sin(rotAngle * (1.0 + noiseRot * 0.3));
  dir = vec2(
    dir.x * ct - dir.y * st,
    dir.x * st + dir.y * ct
  );

  float flowTime = t * uWarpSpeed;
  vec2 warpDir = dir * uWarpFreq;
  float fx = sin(warpDir.y + flowTime + sin(warpDir.x * 0.7 + flowTime * 0.5) * 0.5) / max(uWarpAmp * 0.1, 0.1);
  float fy = sin(warpDir.x * 1.1 + flowTime * 0.8 + cos(warpDir.y * 0.6 + flowTime * 0.3) * 0.4) / max(uWarpAmp * 0.1, 0.1);
  dir.x += fx * uWarpStrength * 0.5;
  dir.y += fy * uWarpStrength * 0.5;

  vec2 noisePos = dir * 0.6 + t * 0.08;
  vec2 warp = domainWarp(noisePos, t);
  vec2 finalPos = noisePos + warp * uWarpStrength * 0.3;

  float d = length(dir);
  float noiseVal = fbm(finalPos);

  float blendX = atan(dir.y, dir.x) / 6.2832 + 0.5;
  float blendY = d * 0.6 + noiseVal * 0.4;

  float timeShift = sin(t * 0.2) * 0.02;

  vec3 col1 = uColor1;
  vec3 col3 = uColor3;

  vec3 col2 = mix(uColor2, uColor3, timeShift * 0.5 + 0.5);

  vec3 layer1 = mix(col1, col2, smoothstep(0.0, 1.0, blendY));
  vec3 layer2 = mix(col2, col3, smoothstep(0.0, 1.0, blendY));
  vec3 col = mix(layer1, layer2, smoothstep(0.2, 0.8, blendX + noiseVal * 0.15));

  col = clamp(col, 0.0, 1.0);

  vec2 grainUv = uv * uGrainScale;
  float grain = random2(grainUv + fract(t * 1.5)).x;
  col += (grain - 0.5) * uGrainAmt;

  float gray = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(gray), col, uSaturation);

  col = pow(col, vec3(uGamma));
  col = (col - 0.5) * uContrast + 0.5;

  col = clamp(col, 0.0, 1.0);

  fragColor = vec4(col, 1.0);
}`
}

export function Grainient({
  color1 = '#909cb2',
  color2 = '#99b4e4',
  color3 = '#333ea9',
  timeSpeed = 0.12,
  warpStrength = 1.8,
  warpFrequency = 3.2,
  warpSpeed = 0.5,
  warpAmplitude = 18,
  rotationAmount = 120,
  grainAmount = 0.01,
  grainScale = 0.6,
  contrast = 1.15,
  gamma = 1,
  saturation = 0.95,
  className = '',
  style,
  opacity = 1,
}: GrainientProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef<{ gl: WebGL2RenderingContext | null; program: WebGLProgram | null; animId: number; startTime: number }>({
    gl: null,
    program: null,
    animId: 0,
    startTime: 0,
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false })
    if (!gl) return

    const vs = gl.createShader(gl.VERTEX_SHADER)!
    gl.shaderSource(vs, vertexSrc)
    gl.compileShader(vs)

    const fs = gl.createShader(gl.FRAGMENT_SHADER)!
    const fsSrc = fragmentSrc()
    gl.shaderSource(fs, fsSrc)
    gl.compileShader(fs)

    const program = gl.createProgram()!
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    gl.useProgram(program)

    const positions = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW)

    const loc = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const c1 = parseHex(color1)
    const c2 = parseHex(color2)
    const c3 = parseHex(color3)

    const uniforms = {
      uColor1: gl.getUniformLocation(program, 'uColor1'),
      uColor2: gl.getUniformLocation(program, 'uColor2'),
      uColor3: gl.getUniformLocation(program, 'uColor3'),
      uTime: gl.getUniformLocation(program, 'uTime'),
      uWarpStrength: gl.getUniformLocation(program, 'uWarpStrength'),
      uWarpFreq: gl.getUniformLocation(program, 'uWarpFreq'),
      uWarpSpeed: gl.getUniformLocation(program, 'uWarpSpeed'),
      uWarpAmp: gl.getUniformLocation(program, 'uWarpAmp'),
      uRotation: gl.getUniformLocation(program, 'uRotation'),
      uGrainAmt: gl.getUniformLocation(program, 'uGrainAmt'),
      uGrainScale: gl.getUniformLocation(program, 'uGrainScale'),
      uContrast: gl.getUniformLocation(program, 'uContrast'),
      uGamma: gl.getUniformLocation(program, 'uGamma'),
      uSaturation: gl.getUniformLocation(program, 'uSaturation'),
      uAspect: gl.getUniformLocation(program, 'uAspect'),
    }

    gl.uniform3f(uniforms.uColor1!, c1[0], c1[1], c1[2])
    gl.uniform3f(uniforms.uColor2!, c2[0], c2[1], c2[2])
    gl.uniform3f(uniforms.uColor3!, c3[0], c3[1], c3[2])
    gl.uniform1f(uniforms.uWarpStrength!, warpStrength)
    gl.uniform1f(uniforms.uWarpFreq!, warpFrequency)
    gl.uniform1f(uniforms.uWarpSpeed!, warpSpeed)
    gl.uniform1f(uniforms.uWarpAmp!, warpAmplitude)
    gl.uniform1f(uniforms.uRotation!, rotationAmount)
    gl.uniform1f(uniforms.uGrainAmt!, grainAmount)
    gl.uniform1f(uniforms.uGrainScale!, grainScale)
    gl.uniform1f(uniforms.uContrast!, contrast)
    gl.uniform1f(uniforms.uGamma!, gamma)
    gl.uniform1f(uniforms.uSaturation!, saturation)

    function resize() {
      const dpr = window.devicePixelRatio || 1
      const w = canvas!.clientWidth
      const h = canvas!.clientHeight
      canvas!.width = w * dpr
      canvas!.height = h * dpr
      gl!.viewport(0, 0, canvas!.width, canvas!.height)
      gl!.uniform1f(uniforms.uAspect!, w / h)
    }

    resize()
    window.addEventListener('resize', resize)

    const startTime = performance.now()
    let animId = 0

    function render() {
      const elapsed = (performance.now() - startTime) / 1000
      gl!.uniform1f(uniforms.uTime!, elapsed * timeSpeed)
      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4)
      animId = requestAnimationFrame(render)
    }

    render()

    stateRef.current = { gl, program, animId, startTime }

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [
    color1, color2, color3,
    timeSpeed, warpStrength, warpFrequency, warpSpeed,
    warpAmplitude, rotationAmount, grainAmount, grainScale,
    contrast, gamma, saturation,
  ])

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        display: 'block',
        width: '100%',
        height: '100%',
        opacity,
        ...style,
      }}
    />
  )
}
