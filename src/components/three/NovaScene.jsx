import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * The Nova Core: a slowly rotating wireframe icosahedron with an inner glow
 * sphere and orbiting particles, reacting to the pointer. Pure three.js, no
 * post-processing, so it stays light on mobile.
 */
export default function NovaScene({ className = "" }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 5.4;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const core = new THREE.Group();
    scene.add(core);

    const geometry = new THREE.IcosahedronGeometry(1.7, 1);
    const wire = new THREE.LineSegments(
      new THREE.WireframeGeometry(geometry),
      new THREE.LineBasicMaterial({ color: 0x008cff, transparent: true, opacity: 0.5 }),
    );
    core.add(wire);

    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.62, 2),
      new THREE.MeshBasicMaterial({ color: 0x008cff, transparent: true, opacity: 0.06 }),
    );
    core.add(shell);

    const inner = new THREE.Mesh(
      new THREE.SphereGeometry(0.9, 32, 32),
      new THREE.MeshBasicMaterial({ color: 0x70cfff, transparent: true, opacity: 0.08 }),
    );
    core.add(inner);

    const count = 220;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const radius = 2.1 + Math.random() * 1.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({ color: 0x70cfff, size: 0.035, transparent: true, opacity: 0.75 }),
    );
    scene.add(particles);

    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };

    const onPointerMove = (event) => {
      const rect = mount.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove);

    const resize = () => {
      const width = mount.clientWidth || 1;
      const height = mount.clientHeight || 1;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(mount);

    let frame = 0;
    let elapsed = 0;
    const clock = new THREE.Clock();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const render = () => {
      const delta = clock.getDelta();
      elapsed += delta;
      target.x += (pointer.x * 0.28 - target.x) * 0.05;
      target.y += (pointer.y * 0.2 - target.y) * 0.05;

      if (!reduced) {
        core.rotation.y += delta * 0.16;
        core.rotation.x = Math.sin(elapsed * 0.25) * 0.14 + target.y * 0.35;
        core.rotation.z = target.x * 0.18;
        particles.rotation.y -= delta * 0.05;
        inner.scale.setScalar(1 + Math.sin(elapsed * 1.4) * 0.04);
      }
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      geometry.dispose();
      particleGeometry.dispose();
      wire.geometry.dispose();
      wire.material.dispose();
      shell.geometry.dispose();
      shell.material.dispose();
      inner.geometry.dispose();
      inner.material.dispose();
      particles.material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className={className} aria-hidden="true" />;
}