import { useRef, useState, useEffect } from "react";
import * as THREE from "three";
import { useTheme } from "next-themes";
import {
  getIsHighFidelityMobilePlanetDevice,
  getIsMobileHeroGraphicLayout,
  getPlanetGraphicMaxPixelRatio,
  getPlanetGraphicShouldAntialias,
  observeHeroGraphicSize,
} from "@/lib/hero-graphic-performance";
import { getPlanetRingRotationDelaySeconds } from "@/lib/hero-intro-timing";
import { getHeroGraphicViewportProgress } from "@/lib/hero-graphic-layout";
import { loadGsap } from "@/lib/motion-runtime";
import { useWebGLContextRecovery } from "@/lib/webgl-context-recovery";

const PLANET_MIN_FOV = 62;
const PLANET_MAX_FOV = 45;
const PLANET_MIN_CAMERA_Z = 21.5;
const PLANET_MAX_CAMERA_Z = 17;
const MOBILE_PLANET_GEOMETRY_SEGMENTS = 48;
const DESKTOP_PLANET_GEOMETRY_SEGMENTS = 128;
const MOBILE_FRAME_BUDGET_MS = 33;
const VISIBLE_PIXEL_CHANNEL_THRESHOLD = 8;
const INITIAL_RENDER_WATCHDOG_MS = 700;

// Create a 3D ring with rectangular cross-section (like the logo)
function createMetallicRing(
  radius: number,
  tubeWidth: number,
  tubeHeight: number,
  segments: number,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];

  // Create ring by extruding a rectangle along a circular path
  // Use exactly `segments` slices and wrap indices to avoid a visible seam.
  for (let i = 0; i < segments; i++) {
    const angle = (i / segments) * Math.PI * 2;

    const rx = Math.cos(angle);
    const rz = Math.sin(angle);
    const cx = rx * radius;
    const cz = rz * radius;

    // Four corners of the rectangular cross-section
    // Inner-bottom, outer-bottom, outer-top, inner-top
    const halfW = tubeWidth / 2;
    const halfH = tubeHeight / 2;

    // Positions for the 4 corners at this segment
    const innerBottom = [cx - rx * halfW, -halfH, cz - rz * halfW];
    const outerBottom = [cx + rx * halfW, -halfH, cz + rz * halfW];
    const outerTop = [cx + rx * halfW, halfH, cz + rz * halfW];
    const innerTop = [cx - rx * halfW, halfH, cz - rz * halfW];

    positions.push(...innerBottom, ...outerBottom, ...outerTop, ...innerTop);
  }

  // Create faces connecting each segment to the next
  for (let i = 0; i < segments; i++) {
    const curr = i * 4;
    const next = ((i + 1) % segments) * 4;

    // Bottom face (innerBottom -> outerBottom)
    indices.push(curr + 0, next + 0, next + 1);
    indices.push(curr + 0, next + 1, curr + 1);

    // Outer face (outerBottom -> outerTop)
    indices.push(curr + 1, next + 1, next + 2);
    indices.push(curr + 1, next + 2, curr + 2);

    // Top face (outerTop -> innerTop)
    indices.push(curr + 2, next + 2, next + 3);
    indices.push(curr + 2, next + 3, curr + 3);

    // Inner face (innerTop -> innerBottom)
    indices.push(curr + 3, next + 3, next + 0);
    indices.push(curr + 3, next + 0, curr + 0);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

function resolveIsDark(theme: string | undefined): boolean {
  if (theme === "dark") return true;
  if (theme === "light") return false;

  if (typeof document !== "undefined") {
    const rootClasses = document.documentElement.classList;
    if (rootClasses.contains("dark")) return true;
    if (rootClasses.contains("light")) return false;
  }

  return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function applyPlanetTheme(
  refs: NonNullable<ReturnType<typeof usePlanetThemeRefs>["current"]>,
  isDark: boolean,
) {
  const s = refs;
  // Dark colors follow the header's unfaded blue; light colors retain the logo palette.
  // Interpolate in sRGB, then convert back for Three's output conversion.
  s.sphereMat.uniforms.highlightColor.value.set(isDark ? 0x0b234c : 0x3876ce).convertLinearToSRGB();
  s.sphereMat.uniforms.midColor.value.set(isDark ? 0x081d3c : 0x153a78).convertLinearToSRGB();
  s.sphereMat.uniforms.shadowColor.value.set(isDark ? 0x081a37 : 0x112d61).convertLinearToSRGB();

  s.ringMat.color.set(isDark ? 0xa4afc0 : 0xd0d8e4);
  s.ringMat.metalness = isDark ? 0.9 : 0.95;
  s.ringMat.roughness = isDark ? 0.18 : 0.14;
  s.ringMat.envMapIntensity = isDark ? 0.7 : 0.9;
  s.ringMat.clearcoat = isDark ? 0.5 : 0.6;
  s.ringMat.clearcoatRoughness = isDark ? 0.1 : 0.06;
  s.ringMat.needsUpdate = true;

  s.edgeLightL.intensity = isDark ? 0.65 : 0.75;
  s.edgeLightR.intensity = isDark ? 0.65 : 0.75;
  s.topLight.color.set(isDark ? 0x919fb3 : 0x3876ce);
  s.topLight.intensity = isDark ? 0.5 : 0.7;

  const ctx = s.envCanvas.getContext("2d");
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0, isDark ? "#919fb3" : "#a4afc0");
    g.addColorStop(0.4, isDark ? "#d0d8e4" : "#f2f5fa");
    g.addColorStop(0.6, isDark ? "#d0d8e4" : "#f2f5fa");
    g.addColorStop(1, isDark ? "#49566b" : "#606f84");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    s.envTex.needsUpdate = true;
  }
}

type PlanetThemeRefs = {
  sphereMat: THREE.ShaderMaterial;
  ringMat: THREE.MeshPhysicalMaterial;
  edgeLightL: THREE.DirectionalLight;
  edgeLightR: THREE.DirectionalLight;
  topLight: THREE.DirectionalLight;
  envTex: THREE.CanvasTexture;
  envCanvas: HTMLCanvasElement;
  render: () => void;
};

type PlanetGraphicDebugPose = {
  ring1: [number, number, number, number];
  ring1Base: [number, number, number, number];
  ring2: [number, number, number, number];
  ring2Base: [number, number, number, number];
};

type PlanetGraphicDebugState = {
  getRenderCount: () => number;
  getPose: () => PlanetGraphicDebugPose;
};

type PlanetGraphicWindow = Window & {
  __PLANET_GRAPHIC_DEBUG__?: boolean;
  __PLANET_GRAPHIC_STATE__?: PlanetGraphicDebugState;
  __VISUAL_TESTING__?: boolean;
};

function usePlanetThemeRefs() {
  return useRef<PlanetThemeRefs | null>(null);
}

function lerp(start: number, end: number, progress: number) {
  return start + (end - start) * progress;
}

function getIsMobileLayout(width: number) {
  return getIsMobileHeroGraphicLayout(width);
}

function getPlanetCameraLayout(width: number) {
  const progress = getHeroGraphicViewportProgress(width);

  return {
    fov: lerp(PLANET_MIN_FOV, PLANET_MAX_FOV, progress),
    cameraZ: lerp(PLANET_MIN_CAMERA_Z, PLANET_MAX_CAMERA_Z, progress),
  };
}

function getPlanetGeometrySegments(isMobileLayout: boolean) {
  // Native-DPR rendering makes 48-segment silhouettes visibly faceted.
  if (isMobileLayout && !getIsHighFidelityMobilePlanetDevice()) {
    return MOBILE_PLANET_GEOMETRY_SEGMENTS;
  }

  return DESKTOP_PLANET_GEOMETRY_SEGMENTS;
}

function hasVisibleWebGLPixels(renderer: THREE.WebGLRenderer) {
  const gl = renderer.getContext();
  if (gl.isContextLost()) return false;

  const width = gl.drawingBufferWidth;
  const height = gl.drawingBufferHeight;
  if (!width || !height) return false;

  const pixel = new Uint8Array(4);
  const samplePoints = [
    [0.5, 0.35],
    [0.4, 0.45],
    [0.5, 0.45],
    [0.6, 0.45],
    [0.35, 0.55],
    [0.5, 0.55],
    [0.65, 0.55],
    [0.4, 0.65],
    [0.5, 0.65],
    [0.6, 0.65],
  ] as const;

  for (const [xRatio, yRatio] of samplePoints) {
    const x = Math.min(width - 1, Math.max(0, Math.round(width * xRatio)));
    const y = Math.min(height - 1, Math.max(0, Math.round(height * yRatio)));

    try {
      gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    } catch {
      return false;
    }

    if (
      pixel[0] > VISIBLE_PIXEL_CHANNEL_THRESHOLD ||
      pixel[1] > VISIBLE_PIXEL_CHANNEL_THRESHOLD ||
      pixel[2] > VISIBLE_PIXEL_CHANNEL_THRESHOLD ||
      pixel[3] > VISIBLE_PIXEL_CHANNEL_THRESHOLD
    ) {
      return true;
    }
  }

  return false;
}

export default function PlanetGraphic({
  onInitError,
  onReady,
}: {
  onInitError?: () => void;
  onReady?: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === "undefined") return false;
    return getIsMobileLayout(window.innerWidth);
  });
  const { resolvedTheme } = useTheme();
  const { contextGeneration, handleContextLost, registerContext, requestContextRecovery } =
    useWebGLContextRecovery(onInitError);
  const latestResolvedThemeRef = useRef(resolvedTheme);
  const themeRefs = usePlanetThemeRefs();
  const getCurrentIsDark = () => resolveIsDark(latestResolvedThemeRef.current);
  const containerHeight = isMobile ? "clamp(22rem, 42vh, 28rem)" : "clamp(28rem, 54vh, 38rem)";
  const translateY = isMobile
    ? "translateY(clamp(-4.5rem, calc(-1rem - 5vh), -3rem))"
    : "translateY(clamp(-4rem, calc(-5rem + 2vw), -2.5rem))";

  // Update Three.js materials in-place when theme changes (no scene rebuild).
  // The ref keeps the newest theme readable from the async init effect below without
  // making that effect re-subscribe on every theme change.
  useEffect(() => {
    latestResolvedThemeRef.current = resolvedTheme;

    const refs = themeRefs.current;
    if (!refs) return;
    applyPlanetTheme(refs, resolveIsDark(resolvedTheme));
    refs.render();
  }, [resolvedTheme, themeRefs]);

  useEffect(() => {
    let dispose: (() => void) | null = null;
    let cancelled = false;
    let initErrorReported = false;
    let renderWatchdogTimeoutId: ReturnType<typeof setTimeout> | null = null;
    const reportInitError = () => {
      if (initErrorReported) return;
      initErrorReported = true;
      onInitError?.();
    };

    void (async () => {
      if (!canvasRef.current || !containerRef.current) return;

      const gsap = await loadGsap();
      if (!gsap) {
        reportInitError();
        return;
      }
      if (cancelled || !canvasRef.current || !containerRef.current) {
        return;
      }

      const canvas = canvasRef.current;
      const container = containerRef.current;
      const isVisualTesting = Boolean((window as PlanetGraphicWindow).__VISUAL_TESTING__);

      const isDark = getCurrentIsDark();

      // Scene setup
      const scene = new THREE.Scene();
      const initialIsMobile = getIsMobileLayout(container.clientWidth);
      const initialCameraLayout = getPlanetCameraLayout(container.clientWidth);
      setIsMobile((prev) => (prev === initialIsMobile ? prev : initialIsMobile));
      const camera = new THREE.PerspectiveCamera(
        initialCameraLayout.fov,
        container.clientWidth / container.clientHeight,
        0.1,
        100,
      );
      camera.position.set(0, 1, initialCameraLayout.cameraZ);
      camera.lookAt(0, -2, 0);

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: getPlanetGraphicShouldAntialias(initialIsMobile),
          premultipliedAlpha: false,
          powerPreference: initialIsMobile ? "low-power" : "default",
        });
      } catch {
        // The GPU process can still be coming back when a long-backgrounded tab
        // resumes, so let the recovery hook retry before giving up on the scene.
        requestContextRecovery();
        return;
      }
      renderer.setDrawingBufferSize(
        container.clientWidth,
        container.clientHeight,
        Math.min(window.devicePixelRatio, getPlanetGraphicMaxPixelRatio(initialIsMobile)),
      );
      renderer.setClearColor(0x000000, 0);
      canvas.addEventListener("webglcontextlost", handleContextLost);
      registerContext(renderer.getContext());

      const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
      scene.add(ambientLight);

      const keyLight = new THREE.DirectionalLight(0xffffff, 1.0);
      keyLight.position.set(5, 8, 10);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xa4afc0, 0.5);
      fillLight.position.set(-8, 2, 5);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(0xffffff, 0.4);
      rimLight.position.set(0, -5, -10);
      scene.add(rimLight);

      const edgeLightColor = 0xf2f5fa;
      const edgeLightLeft = new THREE.DirectionalLight(edgeLightColor, isDark ? 0.65 : 0.75);
      edgeLightLeft.position.set(-12, 0, 6);
      scene.add(edgeLightLeft);

      const edgeLightRight = new THREE.DirectionalLight(edgeLightColor, isDark ? 0.65 : 0.75);
      edgeLightRight.position.set(12, 1, 6);
      scene.add(edgeLightRight);

      const topLight = new THREE.DirectionalLight(isDark ? 0x919fb3 : 0x3876ce, isDark ? 0.5 : 0.7);
      topLight.position.set(0, 15, 5);
      scene.add(topLight);

      const sphereRadius = 7;
      const sphereY = -5;
      const sphereGeometrySegments = getPlanetGeometrySegments(initialIsMobile);
      const sphereGeometry = new THREE.SphereGeometry(
        sphereRadius,
        sphereGeometrySegments,
        sphereGeometrySegments,
      );

      const sphereMaterial = new THREE.ShaderMaterial({
        transparent: false,
        depthWrite: true,
        uniforms: {
          highlightColor: { value: new THREE.Color() },
          midColor: { value: new THREE.Color() },
          shadowColor: { value: new THREE.Color() },
        },
        vertexShader: `
        varying vec3 vNormal;

        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
        fragmentShader: `
        uniform vec3 highlightColor;
        uniform vec3 midColor;
        uniform vec3 shadowColor;

        varying vec3 vNormal;

        void main() {
          // logo.svg: circle (1001.7, 1006.6), radius 444;
          // radial gradient (777.7559, 711.9921), radius 796.7305.
          vec2 logoPosition = vec2(1001.7, 1006.6) + normalize(vNormal).xy * vec2(444.0, -444.0);
          float gradientRadius = distance(logoPosition, vec2(777.7559, 711.9921)) / 796.7305;
          vec3 color = mix(highlightColor, midColor, clamp((gradientRadius - 0.0324) / (0.7121 - 0.0324), 0.0, 1.0));
          color = mix(color, shadowColor, clamp((gradientRadius - 0.7121) / (1.0 - 0.7121), 0.0, 1.0));

          gl_FragColor = sRGBTransferEOTF(vec4(color, 1.0));
          #include <colorspace_fragment>
        }
      `,
      });

      const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
      sphere.position.set(0, sphereY, 0);
      scene.add(sphere);

      const ringRadius = 8.2;
      const createRingGeometry = (mobile: boolean) =>
        createMetallicRing(ringRadius, mobile ? 0.5 : 0.3, 0.2, getPlanetGeometrySegments(mobile));
      let ringLayoutIsMobile = initialIsMobile;

      const ringMaterial = new THREE.MeshPhysicalMaterial({
        depthWrite: true,
        side: THREE.DoubleSide,
      });

      const envMapSize = 64;
      const envMapCanvas = document.createElement("canvas");
      envMapCanvas.width = envMapSize;
      envMapCanvas.height = envMapSize;
      if (!envMapCanvas.getContext("2d")) {
        reportInitError();
        return;
      }
      const envTexture = new THREE.CanvasTexture(envMapCanvas);
      envTexture.mapping = THREE.EquirectangularReflectionMapping;
      ringMaterial.envMap = envTexture;

      // ============================================
      // RING CONFIGURATION
      // ============================================
      // Adjust these values to change ring positions and tilts
      //
      // Rotation angles (in radians):
      // - RotX: Tilt forward/backward (0 = horizontal, PI/2 = vertical)
      // - RotY: Rotate around Y-axis (affects starting angle)
      // - RotZ: Sideways tilt (roll)
      //
      // Position offsets (relative to sphere center):
      // - X: left (-) / right (+)
      // - Y: down (-) / up (+)
      // - Z: back (-) / forward (+)

      // Ring 1 Configuration (upper arc - tilted forward over the planet)
      const ring1RotX = Math.PI * 0.79; // Forward/backward tilt
      const ring1RotY = -0.3; // Rotation around Y-axis (affects start position)
      const ring1RotZ = 0.15; // Sideways tilt
      const ring1PosX = -0.5; // Horizontal offset
      const ring1PosY = -0.5; // Vertical offset (0 = same as sphere center)
      const ring1PosZ = 1; // Depth offset

      // Ring 2 Configuration (diagonal sweep - upper right to lower left)
      const ring2RotX = Math.PI * 0.77; // Forward/backward tilt (more vertical)
      const ring2RotY = -0.35; // Rotation around Y-axis (affects start position)
      const ring2RotZ = -1.3; // Sideways tilt (leaning right)
      const ring2PosX = 0.1; // Horizontal offset
      const ring2PosY = 0.5; // Vertical offset (0 = same as sphere center)
      const ring2PosZ = 1; // Depth offset

      // ============================================

      const ring1 = new THREE.Mesh(createRingGeometry(initialIsMobile), ringMaterial);
      ring1.rotation.set(ring1RotX, ring1RotY, ring1RotZ);
      ring1.position.set(ring1PosX, sphereY + ring1PosY, ring1PosZ);
      scene.add(ring1);

      const ring2 = new THREE.Mesh(ring1.geometry, ringMaterial);
      ring2.rotation.set(ring2RotX, ring2RotY, ring2RotZ);
      ring2.position.set(ring2PosX, sphereY + ring2PosY, ring2PosZ);
      scene.add(ring2);

      const sizeObserver = observeHeroGraphicSize(container, (width, height) => {
        const isMobileNow = getIsMobileLayout(width);
        const nextCameraLayout = getPlanetCameraLayout(width);

        setIsMobile((prev) => (prev === isMobileNow ? prev : isMobileNow));
        camera.fov = nextCameraLayout.fov;
        camera.aspect = width / height;
        camera.position.set(0, 1, nextCameraLayout.cameraZ);
        camera.updateProjectionMatrix();
        renderer.setDrawingBufferSize(
          width,
          height,
          Math.min(window.devicePixelRatio, getPlanetGraphicMaxPixelRatio(isMobileNow)),
        );

        // Ring cross-section matches mobile vs desktop layout; rebuild only when crossing breakpoint.
        if (isMobileNow !== ringLayoutIsMobile) {
          ringLayoutIsMobile = isMobileNow;
          ring1.geometry.dispose();
          ring1.geometry = createRingGeometry(isMobileNow);
          ring2.geometry = ring1.geometry;
        }
        renderer.render(scene, camera);
      });

      const ring1BaseQuaternion = ring1.quaternion.clone();
      const ring2BaseQuaternion = ring2.quaternion.clone();
      const rotation = new THREE.Quaternion();
      const axis1 = new THREE.Vector3();
      const axis2 = new THREE.Vector3();
      const randomizeAxes = () => {
        for (const axis of [axis1, axis2]) {
          axis.set(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1);
          if (axis.lengthSq() < 0.0001) axis.set(0, 1, 0);
          axis.normalize();
        }
      };

      // The untextured sphere's gradient is in view space. Only the rings
      // change the image, so GSAP's delay and repeatDelay need no render loop.
      const progress = { value: 0 };
      let lastRenderTime = 0;
      const ringRotationTween = gsap.to(progress, {
        value: 1,
        duration: 7,
        ease: "sine.inOut",
        delay: getPlanetRingRotationDelaySeconds(),
        repeat: -1,
        repeatDelay: 5,
        onStart: randomizeAxes,
        onRepeat: randomizeAxes,
        onUpdate: () => {
          // Use the frame timestamp, independent of how late the callback runs.
          // Always draw the final pose before the five-second hold.
          const now = Number(document.timeline.currentTime ?? performance.now());
          if (
            ringLayoutIsMobile &&
            now - lastRenderTime < MOBILE_FRAME_BUDGET_MS &&
            progress.value < 1
          ) {
            return;
          }
          lastRenderTime = now;
          sizeObserver.checkPixelRatio();

          const angle = progress.value * Math.PI * 2;
          ring1.quaternion
            .copy(ring1BaseQuaternion)
            .premultiply(rotation.setFromAxisAngle(axis1, angle));
          ring2.quaternion
            .copy(ring2BaseQuaternion)
            .premultiply(rotation.setFromAxisAngle(axis2, angle));
          renderer.render(scene, camera);
        },
      });

      themeRefs.current = {
        sphereMat: sphereMaterial,
        ringMat: ringMaterial,
        edgeLightL: edgeLightLeft,
        edgeLightR: edgeLightRight,
        topLight,
        envTex: envTexture,
        envCanvas: envMapCanvas,
        render: () => renderer.render(scene, camera),
      };
      applyPlanetTheme(themeRefs.current, getCurrentIsDark());
      renderer.render(scene, camera);

      renderWatchdogTimeoutId = setTimeout(() => {
        if (cancelled || initErrorReported) return;

        renderer.render(scene, camera);
        if (!hasVisibleWebGLPixels(renderer)) {
          // A blank read on a dead context is a purge, not an incapable device.
          if (renderer.getContext().isContextLost()) requestContextRecovery();
          else reportInitError();
          return;
        }

        onReady?.();
      }, INITIAL_RENDER_WATCHDOG_MS);

      if ((window as PlanetGraphicWindow).__PLANET_GRAPHIC_DEBUG__) {
        (window as PlanetGraphicWindow).__PLANET_GRAPHIC_STATE__ = {
          getRenderCount: () => renderer.info.render.frame,
          getPose: () => ({
            ring1: ring1.quaternion.toArray() as [number, number, number, number],
            ring1Base: ring1BaseQuaternion.toArray() as [number, number, number, number],
            ring2: ring2.quaternion.toArray() as [number, number, number, number],
            ring2Base: ring2BaseQuaternion.toArray() as [number, number, number, number],
          }),
        };
      }

      let pageVisible = document.visibilityState === "visible";
      let inViewport = true;
      const syncAnimationState = () => {
        ringRotationTween.paused(!pageVisible || !inViewport || isVisualTesting);
      };

      const handleVisibilityChange = () => {
        pageVisible = document.visibilityState === "visible";
        syncAnimationState();
      };

      const intersectionObserver = new IntersectionObserver(
        ([entry]) => {
          inViewport = entry?.isIntersecting ?? false;
          syncAnimationState();
        },
        { threshold: 0 },
      );
      intersectionObserver.observe(container);
      document.addEventListener("visibilitychange", handleVisibilityChange);
      syncAnimationState();

      dispose = () => {
        themeRefs.current = null;
        sizeObserver.disconnect();
        canvas.removeEventListener("webglcontextlost", handleContextLost);
        registerContext(null);
        if (renderWatchdogTimeoutId) {
          clearTimeout(renderWatchdogTimeoutId);
        }
        document.removeEventListener("visibilitychange", handleVisibilityChange);
        intersectionObserver.disconnect();

        ringRotationTween.kill();
        scene.remove(ring1);
        scene.remove(ring2);
        sphereGeometry.dispose();
        sphereMaterial.dispose();
        ring1.geometry.dispose();
        ringMaterial.dispose();
        envTexture.dispose();

        if ((window as PlanetGraphicWindow).__PLANET_GRAPHIC_STATE__) {
          delete (window as PlanetGraphicWindow).__PLANET_GRAPHIC_STATE__;
        }
        renderer.dispose();
      };
    })().catch(() => {
      if (!cancelled) {
        reportInitError();
      }
    });

    return () => {
      cancelled = true;
      dispose?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- theme changes handled by separate effect; recovery callbacks are stable for the component's lifetime
  }, [contextGeneration, onInitError, onReady, themeRefs]);

  return (
    <div
      ref={containerRef}
      className="relative pointer-events-none w-full overflow-hidden overscroll-none"
      style={{
        height: containerHeight,
        transform: translateY,
      }}
    >
      <canvas key={contextGeneration} ref={canvasRef} className="block w-full h-full" />
      {/* Bottom fade gradient overlay - tall and strong to dissolve into next section */}
      <div
        className="absolute bottom-0 left-0 right-0 h-40 md:h-[clamp(10rem,calc(15rem-4vw),14rem)] pointer-events-none z-10"
        style={{
          background:
            "linear-gradient(to top, hsl(var(--background)) 0%, hsl(var(--background)) 25%, hsl(var(--background) / 0.9) 40%, hsl(var(--background) / 0.6) 60%, hsl(var(--background) / 0.2) 80%, transparent 100%)",
        }}
      />
    </div>
  );
}
