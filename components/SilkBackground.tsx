"use client";
import { useEffect, useRef } from "react";
import frag from "./silk.frag";

const vert = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }";

export default function SilkBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl");
    if (!gl) return; // the plain background stays

    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);

    const at = (name: string) => gl.getUniformLocation(program, name);
    const colors = new Float32Array(24);
    colors.fill(0.549, 3, 6);
    colors.fill(0.549, 9, 12);
    gl.uniform3fv(at("u_colors[0]"), colors);
    gl.uniform4f(at("u_shape"), 1.26, 0.09, 0.5, 0);
    gl.uniform4f(at("u_surface"), 2.4, 1.11, -0.07, 0);
    gl.uniform4f(at("u_finish"), 0, 0, 0, 0.17);
    gl.uniform4f(at("u_transform"), 1581, 0, 0, 1);
    gl.uniform4f(at("u_space"), -0.23, 0, 0, 0);
    gl.uniform4f(at("u_cursor"), 0, 2, 0.65, 0.46);
    const scene = at("u_scene");

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last = 0;
    const draw = (ms: number) => {
      if (!still) frame = requestAnimationFrame(draw);
      if (!still && ms - last < 33) return; // about 30 fps
      last = ms;
      const w = Math.round(canvas.clientWidth * 0.6);
      const h = Math.round(canvas.clientHeight * 0.6);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform4f(scene, w, h, (ms / 1000) * 0.31, 4);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const onVisibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden) frame = requestAnimationFrame(draw);
    };
    document.addEventListener("visibilitychange", onVisibility);
    onVisibility();

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <>
      <canvas ref={ref} aria-hidden className="silk" />
      <div aria-hidden className="shade" />
    </>
  );
}