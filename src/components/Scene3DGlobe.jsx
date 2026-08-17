import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * A lightweight, dependency-free (besides `three`) rotating wireframe globe
 * with a pulsing "safe route" arc and orbiting location markers.
 *
 * Pure three.js (no react-three-fiber) so it stays small and predictable —
 * it mounts a renderer into a div, animates on requestAnimationFrame, and
 * tears itself down cleanly on unmount / resize.
 */
export default function Scene3DGlobe({ className = '', height = 380 }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const width = mount.clientWidth || 400;
    const heightPx = height;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(45, width / heightPx, 0.1, 100);
    camera.position.set(0, 0.6, 5.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, heightPx);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    // ---- Globe (wireframe sphere, cyan) ----
    const globeGeo = new THREE.IcosahedronGeometry(1.6, 3);
    const globeMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const globe = new THREE.Mesh(globeGeo, globeMat);
    scene.add(globe);

    // Inner glow sphere (violet, solid, very transparent)
    const glowGeo = new THREE.SphereGeometry(1.55, 32, 32);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xa78bfa,
      transparent: true,
      opacity: 0.06,
    });
    scene.add(new THREE.Mesh(glowGeo, glowMat));

    // ---- Orbiting "location" markers ----
    const markerGroup = new THREE.Group();
    const markerCount = 6;
    const markers = [];
    for (let i = 0; i < markerCount; i++) {
      const geo = new THREE.SphereGeometry(0.045, 12, 12);
      const mat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x22d3ee : 0xa78bfa });
      const marker = new THREE.Mesh(geo, mat);
      const phi = Math.acos(-1 + (2 * i) / markerCount);
      const theta = Math.sqrt(markerCount * Math.PI) * phi;
      marker.position.setFromSphericalCoords(1.72, phi, theta);
      markers.push(marker);
      markerGroup.add(marker);
    }
    scene.add(markerGroup);

    // ---- Route arc connecting two markers (the "safe route") ----
    const start = markers[0].position.clone();
    const end = markers[3].position.clone();
    const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(2.3);
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const routePoints = curve.getPoints(64);
    const routeGeo = new THREE.BufferGeometry().setFromPoints(routePoints);
    const routeMat = new THREE.LineBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.9 });
    const routeLine = new THREE.Line(routeGeo, routeMat);
    scene.add(routeLine);

    // Pulse dot traveling along the route
    const pulseGeo = new THREE.SphereGeometry(0.06, 12, 12);
    const pulseMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const pulse = new THREE.Mesh(pulseGeo, pulseMat);
    scene.add(pulse);

    let raf;
    let t = 0;
    const clock = new THREE.Clock();

    function animate() {
      const delta = clock.getDelta();
      t += delta * 0.25;

      globe.rotation.y += delta * 0.12;
      markerGroup.rotation.y += delta * 0.12;
      routeLine.rotation.y += delta * 0.12;

      const pulseT = (Math.sin(t * 2) + 1) / 2;
      const p = curve.getPoint(pulseT);
      pulse.position.copy(p).applyAxisAngle(new THREE.Vector3(0, 1, 0), markerGroup.rotation.y);

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    }
    animate();

    function handleResize() {
      const w = mount.clientWidth || 400;
      camera.aspect = w / heightPx;
      camera.updateProjectionMatrix();
      renderer.setSize(w, heightPx);
    }
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      globeGeo.dispose();
      globeMat.dispose();
      glowGeo.dispose();
      glowMat.dispose();
      routeGeo.dispose();
      routeMat.dispose();
      pulseGeo.dispose();
      pulseMat.dispose();
      markers.forEach((m) => {
        m.geometry.dispose();
        m.material.dispose();
      });
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [height]);

  return <div ref={mountRef} className={className} style={{ height }} />;
}
