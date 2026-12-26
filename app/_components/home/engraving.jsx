"use client";

import { useEffect, useRef, useState } from "react";

import { PLATE, RELIEF } from "./engraving-images";
import { FRAGMENT_SHADER, VERTEX_SHADER } from "./engraving-shader";
import styles from "./home.module.css";

const RISE_DELAY = 200;
const RISE_DURATION = 1500;
const UNIFORMS = [
  "plate",
  "relief",
  "size",
  "density",
  "figure",
  "pointer",
  "ink",
  "paper",
  "pitch",
  "rise",
  "time"
];

function loadImage(src) {
  const image = new Image();
  image.src = src;
  return image.decode().then(() => image);
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

function createProgram(gl) {
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error("The engraving shader did not compile.");
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  );
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  return Object.fromEntries(
    UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)])
  );
}

function bindTexture(gl, unit, image) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
}

function readColor(style, name) {
  return style
    .getPropertyValue(name)
    .trim()
    .split(/\s+/)
    .map((channel) => Number(channel) / 255);
}

/** Sets up drawing and returns its cleanup. */
function startEngraving({ canvas, figure, images }) {
  const gl = canvas.getContext("webgl", { antialias: false });

  if (!gl?.getExtension("OES_standard_derivatives")) {
    throw new Error("WebGL is not available.");
  }

  const uniforms = createProgram(gl);
  const style = getComputedStyle(canvas);
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = {
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    strength: 0,
    target: 0
  };
  const started = performance.now();
  let frame = 0;
  let visible = true;

  images.forEach((image, unit) => bindTexture(gl, unit, image));
  gl.uniform1i(uniforms.plate, 0);
  gl.uniform1i(uniforms.relief, 1);

  function measure() {
    const frameBox = canvas.getBoundingClientRect();
    const box = figure.getBoundingClientRect();
    const density = Math.min(window.devicePixelRatio || 1, 2);
    const x = box.left - frameBox.left;
    const y = box.top - frameBox.top;
    const stacked = window.matchMedia("(max-width: 860px)").matches;

    canvas.width = Math.round(frameBox.width * density);
    canvas.height = Math.round(frameBox.height * density);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniforms.size, frameBox.width, frameBox.height);
    gl.uniform1f(uniforms.density, density);
    gl.uniform4f(uniforms.figure, x, y, box.width, box.height);
    // Finer than this and the strokes blur together on a standard screen.
    gl.uniform1f(uniforms.pitch, density < 1.5 ? 3.2 : stacked ? 2 : 2.3);
  }

  function draw(now) {
    const progress = still.matches
      ? 1
      : Math.min(Math.max((now - started - RISE_DELAY) / RISE_DURATION, 0), 1);

    pointer.x += (pointer.targetX - pointer.x) * 0.08;
    pointer.y += (pointer.targetY - pointer.y) * 0.08;
    pointer.strength += (pointer.target - pointer.strength) * 0.06;
    gl.uniform3f(uniforms.pointer, pointer.x, pointer.y, pointer.strength);
    gl.uniform1f(uniforms.rise, 1 - (1 - progress) ** 4);
    gl.uniform1f(uniforms.time, (now - started) / 1000);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // Draws only while something changes: the portrait rising, or the pointer.
  function tick(now) {
    draw(now);

    const rising = now - started < RISE_DELAY + RISE_DURATION;
    const stirred = pointer.target > 0 || pointer.strength > 0.004;
    const moving = visible && !still.matches && (rising || stirred);

    frame = moving ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (!frame) {
      frame = requestAnimationFrame(tick);
    }
  }

  function handlePointer(event) {
    const box = canvas.getBoundingClientRect();
    pointer.targetX = event.clientX - box.left;
    pointer.targetY = event.clientY - box.top;
    pointer.target =
      event.pointerType === "mouse" && pointer.targetY < box.height ? 1 : 0;

    if (pointer.target && pointer.strength < 0.01) {
      pointer.x = pointer.targetX;
      pointer.y = pointer.targetY;
    }

    if (pointer.target && !still.matches) {
      wake();
    }
  }

  const resize = new ResizeObserver(() => {
    measure();
    wake();
  });
  const sight = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;

    if (visible) {
      wake();
    }
  });

  measure();
  gl.uniform3f(uniforms.ink, ...readColor(style, "--ink"));
  gl.uniform3f(uniforms.paper, ...readColor(style, "--paper"));
  wake();
  resize.observe(canvas);
  sight.observe(canvas);
  window.addEventListener("pointermove", handlePointer, { passive: true });
  still.addEventListener("change", wake);

  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    sight.disconnect();
    window.removeEventListener("pointermove", handlePointer);
    still.removeEventListener("change", wake);
  };
}

/** The portrait, engraved live. Falls back to the cut-out photo. */
export function Engraving({ label }) {
  const canvasRef = useRef(null);
  const figureRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let stop = () => {};

    Promise.all([loadImage(PLATE), loadImage(RELIEF)])
      .then((images) => {
        if (!cancelled) {
          stop = startEngraving({
            canvas: canvasRef.current,
            figure: figureRef.current,
            images
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFailed(true);
        }
      });

    return () => {
      cancelled = true;
      stop();
    };
  }, []);

  return (
    <>
      <canvas aria-hidden="true" className={styles.engraving} ref={canvasRef} />
      <div
        aria-label={label}
        className={styles.figure}
        data-fallback={failed ? "true" : undefined}
        ref={figureRef}
        role="img"
      />
      <noscript>
        <style>{`.${styles.figure}{background-image:url(${PLATE})}`}</style>
      </noscript>
    </>
  );
}
