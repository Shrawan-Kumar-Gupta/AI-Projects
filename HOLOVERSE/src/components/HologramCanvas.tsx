import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { HOLOGRAPHIC_OBJECTS } from '../data/objects';

interface HologramCanvasProps {
  selectedObjectId: string;
  activePartId: string | null;
  explodedAmount: number;
  isXRayMode: boolean;
  xRayOpacity: number;
  crossSectionSlice: number;
  isCrossSectionEnabled: boolean;
  isAutoRotating: boolean;
  rotationSpeed: number;
  zoomLevel: number;
  isLaserPointerActive: boolean;
  onHoverPart: (partId: string | null) => void;
  onClickPart: (partId: string) => void;
  gestureState: {
    handX: number; // -1 to 1
    handY: number; // -1 to 1
    handZ: number; // 0 to 1
    isPinching: boolean;
    isGrabbing: boolean;
    gestureName: string;
    twoHandDistance?: number | null;
    isTwoHands?: boolean;
  };
}

export default function HologramCanvas({
  selectedObjectId,
  activePartId,
  explodedAmount,
  isXRayMode,
  xRayOpacity,
  crossSectionSlice,
  isCrossSectionEnabled,
  isAutoRotating,
  rotationSpeed,
  zoomLevel,
  isLaserPointerActive,
  onHoverPart,
  onClickPart,
  gestureState,
}: HologramCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const zoomHUDRef = useRef<HTMLDivElement>(null);
  
  // High performance state reference to avoid stale closures in Three.js loop
  const stateRef = useRef({
    selectedObjectId,
    activePartId,
    explodedAmount,
    isXRayMode,
    xRayOpacity,
    crossSectionSlice,
    isCrossSectionEnabled,
    isAutoRotating,
    rotationSpeed,
    zoomLevel,
    isLaserPointerActive,
    gestureState,
  });

  useEffect(() => {
    stateRef.current = {
      selectedObjectId,
      activePartId,
      explodedAmount,
      isXRayMode,
      xRayOpacity,
      crossSectionSlice,
      isCrossSectionEnabled,
      isAutoRotating,
      rotationSpeed,
      zoomLevel,
      isLaserPointerActive,
      gestureState,
    };
  }, [
    selectedObjectId,
    activePartId,
    explodedAmount,
    isXRayMode,
    xRayOpacity,
    crossSectionSlice,
    isCrossSectionEnabled,
    isAutoRotating,
    rotationSpeed,
    zoomLevel,
    isLaserPointerActive,
    gestureState,
  ]);

  const [hoveredPartName, setHoveredPartName] = useState<string | null>(null);

  // Mount only once to prevent WebGL Context Recreation Stutter!
  useEffect(() => {
    if (!mountRef.current || !canvasRef.current) return;

    const container = mountRef.current;
    const canvas = canvasRef.current;

    // --- Scene Setup ---
    const scene = new THREE.Scene();
    // Cyber-laboratory atmospheric fog
    scene.fog = new THREE.FogExp2('#010b1a', 0.06);

    // --- Camera Setup ---
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.5);

    // --- WebGLRenderer with High Performance Settings ---
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      precision: 'highp',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.localClippingEnabled = true;

    // --- Cinematic Sci-Fi Studio Lighting ---
    const ambientLight = new THREE.AmbientLight('#092240', 1.8);
    scene.add(ambientLight);

    // Dynamic key directional lights (Cyan + Purple high contrast pairing)
    const keyLightCyan = new THREE.DirectionalLight('#00f0ff', 4.0);
    keyLightCyan.position.set(5, 5, 5);
    scene.add(keyLightCyan);

    const keyLightPurple = new THREE.DirectionalLight('#bf00ff', 3.0);
    keyLightPurple.position.set(-5, -3, 3);
    scene.add(keyLightPurple);

    // Pulsing core light
    const pointLight = new THREE.PointLight('#00f0ff', 3.5, 12);
    pointLight.position.set(0, 0, 0);
    scene.add(pointLight);

    // Dynamic rotating rim light to create spectacular local light scattering highlights
    const rimLight = new THREE.PointLight('#bf00ff', 4.0, 15);
    rimLight.position.set(0, 4, -3);
    scene.add(rimLight);

    // --- Clipping Planes (Cross Section) ---
    const clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1.0);

    // --- Ambient Laboratory Space Particles ---
    const particleCount = 350;
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 12;
      positions[i + 1] = (Math.random() - 0.5) * 12;
      positions[i + 2] = (Math.random() - 0.5) * 12;

      // Cyan-purple gradient particle hues
      const isTeal = Math.random() > 0.5;
      colors[i] = isTeal ? 0.0 : 0.75; // R
      colors[i + 1] = isTeal ? 0.94 : 0.0; // G
      colors[i + 2] = 1.0; // B
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.065,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // Holographic horizontal grid ring
    const gridHelper = new THREE.GridHelper(8, 20, '#00f0ff', '#004466');
    gridHelper.position.y = -2.5;
    if (gridHelper.material instanceof THREE.Material) {
      gridHelper.material.transparent = true;
      gridHelper.material.opacity = 0.3;
    }
    scene.add(gridHelper);

    // Dynamic scanning ring
    const scanRingGeom = new THREE.RingGeometry(2.4, 2.5, 64);
    const scanRingMat = new THREE.MeshBasicMaterial({
      color: '#00f0ff',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
    });
    const scanRing = new THREE.Mesh(scanRingGeom, scanRingMat);
    scanRing.rotation.x = Math.PI / 2;
    scene.add(scanRing);

    // --- Orbital Tech Gimbal Rings (Vibrant holographic environment) ---
    const techGimbalGroup = new THREE.Group();
    scene.add(techGimbalGroup);

    // Ring 1 (Inner Cyan Ring with dashes)
    const techRing1Geom = new THREE.RingGeometry(2.9, 2.93, 64);
    const techRing1Mat = new THREE.MeshBasicMaterial({
      color: '#00f0ff',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
    });
    const techRing1 = new THREE.Mesh(techRing1Geom, techRing1Mat);
    techRing1.rotation.x = Math.PI / 2;
    techGimbalGroup.add(techRing1);

    // Ring 2 (Outer Purple Ring)
    const techRing2Geom = new THREE.RingGeometry(3.1, 3.12, 64);
    const techRing2Mat = new THREE.MeshBasicMaterial({
      color: '#bf00ff',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending,
    });
    const techRing2 = new THREE.Mesh(techRing2Geom, techRing2Mat);
    techRing2.rotation.y = Math.PI / 2;
    techGimbalGroup.add(techRing2);

    // Adding dynamic sci-fi tick notches on the horizontal tracking ring
    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 6) {
      const tickGeom = new THREE.BoxGeometry(0.03, 0.12, 0.01);
      const tickMat = new THREE.MeshBasicMaterial({
        color: '#00f0ff',
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
      });
      const tick = new THREE.Mesh(tickGeom, tickMat);
      tick.position.set(2.915 * Math.cos(angle), 0, 2.915 * Math.sin(angle));
      tick.rotation.y = -angle;
      techGimbalGroup.add(tick);
    }

    // Laser pointer line
    const laserGeometry = new THREE.BufferGeometry();
    const laserVertices = new Float32Array([0, 0, 0, 0, 0, 0]);
    laserGeometry.setAttribute('position', new THREE.BufferAttribute(laserVertices, 3));
    const laserMaterial = new THREE.LineBasicMaterial({
      color: '#ff0055',
      linewidth: 3,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
    });
    const laserLine = new THREE.Line(laserGeometry, laserMaterial);
    scene.add(laserLine);

    // --- Main Object Group ---
    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // Dynamic meshes mapped by partId
    let objectPartsMap = new Map<string, THREE.Object3D>();

    // GC helper: recursively disposes of geometries, materials, and textures to avoid memory leaks!
    const disposeObject = (obj: THREE.Object3D) => {
      obj.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          if (child.geometry) child.geometry.dispose();
          if (child.material) {
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            mats.forEach((mat) => mat.dispose());
          }
        } else if (child instanceof THREE.Points) {
          if (child.geometry) child.geometry.dispose();
          if (child.material) {
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            mats.forEach((mat) => mat.dispose());
          }
        } else if (child instanceof THREE.Line) {
          if (child.geometry) child.geometry.dispose();
          if (child.material) {
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            mats.forEach((mat) => mat.dispose());
          }
        }
      });
    };

    const clearObject = () => {
      while (mainGroup.children.length > 0) {
        const obj = mainGroup.children[0];
        disposeObject(obj);
        mainGroup.remove(obj);
      }
      objectPartsMap.clear();
    };

    // --- Custom Holographic Material Enhancements ---
    // Apply extremely high emissivity, dual-layer outer glow shells, and additive properties
    const applyHolographicGlowEffects = (obj: THREE.Object3D) => {
      obj.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.frustumCulled = true;

          if (child.material) {
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            mats.forEach((mat) => {
              if (mat instanceof THREE.MeshStandardMaterial) {
                // Increase base emissive intensity dramatically (300-500% boost!)
                if (!mat.emissive || mat.emissive.getHex() === 0x000000) {
                  mat.emissive = new THREE.Color(mat.color);
                }
                mat.emissiveIntensity = 4.5; // Highly luminous emissive core
                mat.roughness = 0.05;
                mat.metalness = 0.95;
                mat.transparent = true;
                mat.opacity = Math.max(mat.opacity, 0.65); // Clear surface definition
                mat.side = THREE.DoubleSide;
                mat.blending = THREE.AdditiveBlending;
              } else if (mat instanceof THREE.MeshBasicMaterial) {
                mat.transparent = true;
                mat.opacity = Math.max(mat.opacity, 0.65);
                mat.side = THREE.DoubleSide;
                mat.blending = THREE.AdditiveBlending;
              }
            });
          }

          // Check if dual-layer outer glow shell is already present
          if (child.userData.isGlowShell || child.name === 'glowShell') return;

          // Duplicate the geometry and attach a glowing wireframe outer shell (Dual-layer rendering)
          const glowGeometry = child.geometry.clone();
          const sourceMaterial = Array.isArray(child.material) ? child.material[0] : child.material;
          
          if (sourceMaterial instanceof THREE.Material) {
            const glowMaterial = sourceMaterial.clone() as any;
            glowMaterial.wireframe = true;
            glowMaterial.transparent = true;
            glowMaterial.blending = THREE.AdditiveBlending;
            
            if (glowMaterial instanceof THREE.MeshStandardMaterial) {
              glowMaterial.emissiveIntensity = 6.0; // Mega edge glow
              glowMaterial.opacity = 0.75;
            } else if (glowMaterial instanceof THREE.MeshBasicMaterial) {
              glowMaterial.opacity = 0.75;
            }

            const glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
            glowMesh.name = 'glowShell';
            glowMesh.scale.setScalar(1.025); // Slightly larger outer shell
            glowMesh.userData.isGlowShell = true;
            
            // Add as child so it moves, rotates, and scales perfectly with the core mesh
            child.add(glowMesh);
          }
        }
      });
    };

    // --- Procedural Generation Builders ---

    const buildEarth = () => {
      clearObject();

      const materials: Record<string, THREE.Material> = {
        crust: new THREE.MeshStandardMaterial({
          color: '#00f0ff',
          emissive: '#00f0ff',
          emissiveIntensity: 4.0,
          wireframe: true,
          transparent: true,
          opacity: 0.5,
          roughness: 0.1,
          metalness: 0.9,
          clippingPlanes: [clipPlane],
        }),
        mantle: new THREE.MeshStandardMaterial({
          color: '#ff5500',
          emissive: '#ff5500',
          emissiveIntensity: 3.5,
          wireframe: true,
          transparent: true,
          opacity: 0.65,
          clippingPlanes: [clipPlane],
        }),
        outer_core: new THREE.MeshStandardMaterial({
          color: '#ffaa00',
          emissive: '#ffaa00',
          emissiveIntensity: 3.5,
          transparent: true,
          opacity: 0.75,
          roughness: 0.2,
          clippingPlanes: [clipPlane],
        }),
        inner_core: new THREE.MeshStandardMaterial({
          color: '#ffffff',
          emissive: '#ffea00',
          emissiveIntensity: 5.5,
          clippingPlanes: [clipPlane],
        }),
      };

      // Crust: Continents outline + latitude grid lines
      const crustGroup = new THREE.Group();
      const outerSphere = new THREE.Mesh(new THREE.SphereGeometry(1.6, 32, 32), materials.crust);
      crustGroup.add(outerSphere);

      // Add latitude rings
      for (let y = -1.2; y <= 1.2; y += 0.4) {
        const r = Math.sqrt(1.6 * 1.6 - y * y);
        const ringGeom = new THREE.RingGeometry(r, r + 0.02, 32);
        const ringMat = new THREE.MeshBasicMaterial({
          color: '#00f0ff',
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.45,
          blending: THREE.AdditiveBlending,
        });
        const ring = new THREE.Mesh(ringGeom, ringMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = y;
        crustGroup.add(ring);
      }
      crustGroup.userData = { partId: 'crust' };
      mainGroup.add(crustGroup);
      objectPartsMap.set('crust', crustGroup);

      // Mantle: Nested concentric sphere
      const mantleMesh = new THREE.Mesh(new THREE.SphereGeometry(1.1, 24, 24), materials.mantle);
      mantleMesh.userData = { partId: 'mantle' };
      mainGroup.add(mantleMesh);
      objectPartsMap.set('mantle', mantleMesh);

      // Outer core: Molten yellow nested sphere
      const outerCoreMesh = new THREE.Mesh(new THREE.SphereGeometry(0.7, 24, 24), materials.outer_core);
      outerCoreMesh.userData = { partId: 'outer_core' };
      mainGroup.add(outerCoreMesh);
      objectPartsMap.set('outer_core', outerCoreMesh);

      // Inner core: Solid core
      const innerCoreMesh = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), materials.inner_core);
      innerCoreMesh.userData = { partId: 'inner_core' };
      mainGroup.add(innerCoreMesh);
      objectPartsMap.set('inner_core', innerCoreMesh);
    };

    const buildAtom = () => {
      clearObject();

      const nucleusGroup = new THREE.Group();
      nucleusGroup.userData = { partId: 'nucleus' };

      // Generate compact nucleon ball structure
      const nucleonRadius = 0.16;
      const nucleonMatP = new THREE.MeshStandardMaterial({
        color: '#ff3c00', // Proton (Red)
        emissive: '#ff3c00',
        emissiveIntensity: 4.5,
        roughness: 0.1,
        metalness: 0.9,
        clippingPlanes: [clipPlane],
      });
      const nucleonMatN = new THREE.MeshStandardMaterial({
        color: '#00f0ff', // Neutron (Teal)
        emissive: '#00f0ff',
        emissiveIntensity: 4.5,
        roughness: 0.1,
        metalness: 0.9,
        clippingPlanes: [clipPlane],
      });

      // 12 tightly packed spheres (6 protons, 6 neutrons)
      const packedCoords: [number, number, number][] = [
        [0, 0, 0],
        [0.2, 0, 0],
        [-0.2, 0, 0],
        [0, 0.2, 0],
        [0, -0.2, 0],
        [0.1, 0.1, 0.2],
        [-0.1, -0.1, 0.2],
        [0.1, -0.1, -0.2],
        [-0.1, 0.1, -0.2],
        [0.2, 0.2, -0.1],
        [-0.2, -0.2, 0.1],
        [0, 0, 0.3],
      ];

      packedCoords.forEach((coord, index) => {
        const isProton = index % 2 === 0;
        const sphere = new THREE.Mesh(
          new THREE.SphereGeometry(nucleonRadius, 16, 16),
          isProton ? nucleonMatP : nucleonMatN
        );
        sphere.position.set(...coord);
        nucleusGroup.add(sphere);
      });

      mainGroup.add(nucleusGroup);
      objectPartsMap.set('nucleus', nucleusGroup);

      // Explode specific offsets for visual separate parts
      const protonsGroup = new THREE.Group();
      protonsGroup.userData = { partId: 'protons' };
      const protonVisualMesh = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 16), nucleonMatP);
      protonsGroup.add(protonVisualMesh);
      objectPartsMap.set('protons', protonsGroup);

      const neutronsGroup = new THREE.Group();
      neutronsGroup.userData = { partId: 'neutrons' };
      const neutronVisualMesh = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 16), nucleonMatN);
      neutronsGroup.add(neutronVisualMesh);
      objectPartsMap.set('neutrons', neutronsGroup);

      // Electron cloud group with orbiting electron paths
      const electronCloudGroup = new THREE.Group();
      electronCloudGroup.userData = { partId: 'electron_cloud' };

      // Orbit lines + electrons
      const orbitColors = ['#bf00ff', '#00f0ff', '#00ff66'];
      const orbits: THREE.Line[] = [];
      const electronsList: THREE.Mesh[] = [];

      for (let o = 0; o < 3; o++) {
        const curve = new THREE.EllipseCurve(0, 0, 1.8, 1.0, 0, 2 * Math.PI, false, 0);
        const points = curve.getPoints(64);
        const orbitGeom = new THREE.BufferGeometry().setFromPoints(points);
        const orbitMat = new THREE.LineBasicMaterial({
          color: orbitColors[o],
          transparent: true,
          opacity: 0.65,
          blending: THREE.AdditiveBlending,
        });
        const orbitLine = new THREE.Line(orbitGeom, orbitMat);
        
        // Rotate orbit paths to make a beautiful intersecting atom
        if (o === 0) orbitLine.rotation.y = Math.PI / 4;
        if (o === 1) orbitLine.rotation.x = Math.PI / 3;
        if (o === 2) {
          orbitLine.rotation.y = -Math.PI / 4;
          orbitLine.rotation.z = Math.PI / 6;
        }

        electronCloudGroup.add(orbitLine);
        orbits.push(orbitLine);

        // Sub-electron point
        const elecGeom = new THREE.SphereGeometry(0.09, 16, 16);
        const elecMat = new THREE.MeshBasicMaterial({
          color: '#ffffff',
          blending: THREE.AdditiveBlending,
        });
        const electronMesh = new THREE.Mesh(elecGeom, elecMat);
        electronCloudGroup.add(electronMesh);
        electronsList.push(electronMesh);
      }

      // Add a misty quantum cloud of probability points
      const probCount = 800;
      const probGeom = new THREE.BufferGeometry();
      const probPos = new Float32Array(probCount * 3);
      for (let p = 0; p < probCount * 3; p += 3) {
        const u = Math.random();
        const v = Math.random();
        const theta = u * 2.0 * Math.PI;
        const phi = Math.acos(2.0 * v - 1.0);
        // Distribute density matching probability density
        const r = 1.0 + Math.log(1.0 - Math.random()) * -0.5;
        probPos[p] = r * Math.sin(phi) * Math.cos(theta);
        probPos[p + 1] = r * Math.sin(phi) * Math.sin(theta);
        probPos[p + 2] = r * Math.cos(phi);
      }
      probGeom.setAttribute('position', new THREE.BufferAttribute(probPos, 3));
      const probMat = new THREE.PointsMaterial({
        color: '#bf00ff',
        size: 0.025,
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
      });
      const probCloud = new THREE.Points(probGeom, probMat);
      electronCloudGroup.add(probCloud);

      mainGroup.add(electronCloudGroup);
      objectPartsMap.set('electron_cloud', electronCloudGroup);

      // Attach orbits and electrons to group metadata so we can animate them in the frame loop
      electronCloudGroup.userData = { electronsList, orbits };
    };

    const buildHeart = () => {
      clearObject();

      const heartMatV = new THREE.MeshStandardMaterial({
        color: '#ff1447',
        emissive: '#ff1447',
        emissiveIntensity: 4.0,
        wireframe: true,
        transparent: true,
        opacity: 0.65,
        clippingPlanes: [clipPlane],
      });
      const heartMatA = new THREE.MeshStandardMaterial({
        color: '#00d5ff',
        emissive: '#00d5ff',
        emissiveIntensity: 4.0,
        wireframe: true,
        transparent: true,
        opacity: 0.65,
        clippingPlanes: [clipPlane],
      });
      const aortaMat = new THREE.MeshStandardMaterial({
        color: '#ff00bf',
        emissive: '#ff00bf',
        emissiveIntensity: 4.5,
        transparent: true,
        opacity: 0.6,
        roughness: 0.1,
        metalness: 0.9,
        clippingPlanes: [clipPlane],
      });
      const valveMat = new THREE.MeshStandardMaterial({
        color: '#00ff66',
        emissive: '#00ff66',
        emissiveIntensity: 5.0,
        transparent: true,
        opacity: 0.85,
        clippingPlanes: [clipPlane],
      });

      // Ventricles: Large conical mesh at bottom
      const ventriclesGroup = new THREE.Group();
      ventriclesGroup.userData = { partId: 'ventricles' };
      const leftVentGeom = new THREE.ConeGeometry(0.8, 1.4, 16);
      leftVentGeom.translate(-0.15, -0.4, 0);
      const rightVentGeom = new THREE.ConeGeometry(0.65, 1.2, 16);
      rightVentGeom.translate(0.15, -0.3, 0);

      const leftVent = new THREE.Mesh(leftVentGeom, heartMatV);
      const rightVent = new THREE.Mesh(rightVentGeom, heartMatV);
      leftVent.rotation.z = Math.PI / 12;
      rightVent.rotation.z = -Math.PI / 12;

      ventriclesGroup.add(leftVent);
      ventriclesGroup.add(rightVent);
      mainGroup.add(ventriclesGroup);
      objectPartsMap.set('ventricles', ventriclesGroup);

      // Atriums: Nested smaller lobes at top
      const atriumsGroup = new THREE.Group();
      atriumsGroup.userData = { partId: 'atriums' };
      const leftAtrium = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 16), heartMatA);
      leftAtrium.position.set(-0.35, 0.45, 0);
      const rightAtrium = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), heartMatA);
      rightAtrium.position.set(0.35, 0.45, 0);

      atriumsGroup.add(leftAtrium);
      atriumsGroup.add(rightAtrium);
      mainGroup.add(atriumsGroup);
      objectPartsMap.set('atriums', atriumsGroup);

      // Aorta: Prominent arch cylinder at top
      const aortaGroup = new THREE.Group();
      aortaGroup.userData = { partId: 'aorta' };
      
      const archPath = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.2, 0.3, 0),
        new THREE.Vector3(-0.15, 0.9, 0.1),
        new THREE.Vector3(-0.3, 1.4, 0.2),
        new THREE.Vector3(-0.6, 1.4, 0.1),
        new THREE.Vector3(-0.8, 0.8, 0),
      ]);
      const aortaGeom = new THREE.TubeGeometry(archPath, 20, 0.16, 8, false);
      const aortaMesh = new THREE.Mesh(aortaGeom, aortaMat);
      aortaGroup.add(aortaMesh);

      // Branching carotid lines
      for (let b = 0; b < 3; b++) {
        const branchGeom = new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8);
        const branch = new THREE.Mesh(branchGeom, aortaMat);
        branch.position.set(-0.25 - b * 0.12, 1.55, 0.15);
        branch.rotation.z = -Math.PI / 10;
        aortaGroup.add(branch);
      }

      mainGroup.add(aortaGroup);
      objectPartsMap.set('aorta', aortaGroup);

      // Valves: Small separator discs
      const valvesGroup = new THREE.Group();
      valvesGroup.userData = { partId: 'valves' };
      const v1 = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 12), valveMat);
      v1.position.set(-0.25, 0.1, 0.1);
      v1.rotation.x = Math.PI / 4;
      const v2 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 12), valveMat);
      v2.position.set(0.25, 0.1, 0.1);
      v2.rotation.x = -Math.PI / 4;

      valvesGroup.add(v1);
      valvesGroup.add(v2);
      mainGroup.add(valvesGroup);
      objectPartsMap.set('valves', valvesGroup);
    };

    const buildDNA = () => {
      clearObject();

      const backBoneMat = new THREE.MeshStandardMaterial({
        color: '#00ccff',
        emissive: '#00ccff',
        emissiveIntensity: 4.0,
        roughness: 0.1,
        metalness: 0.9,
      });
      const basePairAtMat = new THREE.MeshStandardMaterial({
        color: '#ff1447', // Adenine-Thymine (Red)
        emissive: '#ff1447',
        emissiveIntensity: 4.5,
      });
      const basePairCgMat = new THREE.MeshStandardMaterial({
        color: '#00ff66', // Cytosine-Guanine (Green)
        emissive: '#00ff66',
        emissiveIntensity: 4.5,
      });

      const backboneGroup = new THREE.Group();
      backboneGroup.userData = { partId: 'sugar_phosphate_backbone' };

      const atGroup = new THREE.Group();
      atGroup.userData = { partId: 'adenine_thymine' };

      const cgGroup = new THREE.Group();
      cgGroup.userData = { partId: 'cytosine_guanine' };

      const helixLength = 4.2;
      const turns = 2.0;
      const radius = 0.8;
      const pointsCount = 30;

      for (let i = 0; i < pointsCount; i++) {
        const t = i / (pointsCount - 1);
        const y = (t - 0.5) * helixLength;
        const angle = t * turns * 2.0 * Math.PI;

        const x1 = radius * Math.sin(angle);
        const z1 = radius * Math.cos(angle);

        const x2 = radius * Math.sin(angle + Math.PI);
        const z2 = radius * Math.cos(angle + Math.PI);

        // Backbone sphere units
        const bbNode1 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), backBoneMat);
        bbNode1.position.set(x1, y, z1);
        const bbNode2 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), backBoneMat);
        bbNode2.position.set(x2, y, z2);

        backboneGroup.add(bbNode1);
        backboneGroup.add(bbNode2);

        // Horizontal connecting rung cylinder
        if (i % 2 === 0) {
          const isAt = i % 4 === 0;
          const cylinderGeom = new THREE.CylinderGeometry(0.04, 0.04, radius * 2, 8);
          cylinderGeom.rotateZ(Math.PI / 2);

          const rMesh = new THREE.Mesh(cylinderGeom, isAt ? basePairAtMat : basePairCgMat);
          rMesh.position.set(0, y, 0);
          rMesh.rotation.y = -angle;

          // Split rungs so they can explode
          if (isAt) {
            atGroup.add(rMesh);
          } else {
            cgGroup.add(rMesh);
          }
        }
      }

      mainGroup.add(backboneGroup);
      objectPartsMap.set('sugar_phosphate_backbone', backboneGroup);

      mainGroup.add(atGroup);
      objectPartsMap.set('adenine_thymine', atGroup);

      mainGroup.add(cgGroup);
      objectPartsMap.set('cytosine_guanine', cgGroup);
    };

    const buildSolarSystem = () => {
      clearObject();

      const sunMat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        emissive: '#ff6600',
        emissiveIntensity: 6.5,
        roughness: 0.1,
      });

      const mercuryMat = new THREE.MeshStandardMaterial({ color: '#888888', emissive: '#888888', emissiveIntensity: 2.0, roughness: 0.6 });
      const venusMat = new THREE.MeshStandardMaterial({ color: '#e27b38', emissive: '#e27b38', emissiveIntensity: 2.0, roughness: 0.5 });
      const marsMat = new THREE.MeshStandardMaterial({ color: '#c1440e', emissive: '#c1440e', emissiveIntensity: 2.5, roughness: 0.6 });

      // Sol (Sun)
      const sunGroup = new THREE.Group();
      sunGroup.userData = { partId: 'sun' };
      const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(0.7, 32, 32), sunMat);
      sunGroup.add(sunMesh);

      // Pulsing coronal outer particles
      const sunRingGeom = new THREE.BufferGeometry();
      const coronaParticles = 40;
      const coronaPos = new Float32Array(coronaParticles * 3);
      for (let cp = 0; cp < coronaParticles * 3; cp += 3) {
        const r = 0.72 + Math.random() * 0.15;
        const theta = Math.random() * Math.PI * 2;
        coronaPos[cp] = r * Math.cos(theta);
        coronaPos[cp + 1] = r * Math.sin(theta);
        coronaPos[cp + 2] = (Math.random() - 0.5) * 0.1;
      }
      sunRingGeom.setAttribute('position', new THREE.BufferAttribute(coronaPos, 3));
      const coronaMat = new THREE.PointsMaterial({ color: '#ff3700', size: 0.08, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending });
      const sunCorona = new THREE.Points(sunRingGeom, coronaMat);
      sunGroup.add(sunCorona);

      mainGroup.add(sunGroup);
      objectPartsMap.set('sun', sunGroup);

      // Inner planets: Orbit rings & small planetary spheres
      const planetsConfig = [
        { id: 'mercury', radius: 1.1, size: 0.09, mat: mercuryMat, speed: 1.5, color: '#00f0ff' },
        { id: 'venus', radius: 1.6, size: 0.13, mat: venusMat, speed: 0.9, color: '#ffaa00' },
        { id: 'mars', radius: 2.2, size: 0.11, mat: marsMat, speed: 0.6, color: '#ff3300' },
      ];

      const planetsList: { id: string; mesh: THREE.Group; radius: number; speed: number; angle: number }[] = [];

      planetsConfig.forEach(cfg => {
        const orbitGroup = new THREE.Group();
        orbitGroup.userData = { partId: cfg.id };

        // 1. Orbit path ring
        const orbitCurve = new THREE.EllipseCurve(0, 0, cfg.radius, cfg.radius, 0, 2 * Math.PI);
        const orbitPoints = orbitCurve.getPoints(64);
        const orbitGeom = new THREE.BufferGeometry().setFromPoints(orbitPoints);
        const orbitLineMat = new THREE.LineBasicMaterial({ color: cfg.color, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending });
        const orbitLine = new THREE.Line(orbitGeom, orbitLineMat);
        orbitLine.rotation.x = Math.PI / 2;
        orbitGroup.add(orbitLine);

        // 2. Planet sphere mesh
        const planetMesh = new THREE.Mesh(new THREE.SphereGeometry(cfg.size, 16, 16), cfg.mat);
        planetMesh.position.set(cfg.radius, 0, 0);
        orbitGroup.add(planetMesh);

        mainGroup.add(orbitGroup);
        objectPartsMap.set(cfg.id, orbitGroup);

        planetsList.push({
          id: cfg.id,
          mesh: orbitGroup,
          radius: cfg.radius,
          speed: cfg.speed,
          angle: Math.random() * Math.PI * 2,
        });
      });

      sunGroup.userData = { planetsList };
    };

    // Initialize object of choice
    const initObject = (objId: string) => {
      if (objId === 'earth') buildEarth();
      else if (objId === 'atom') buildAtom();
      else if (objId === 'heart') buildHeart();
      else if (objId === 'dna') buildDNA();
      else if (objId === 'solar_system') buildSolarSystem();

      const objectMeta = HOLOGRAPHIC_OBJECTS.find(o => o.id === objId);
      if (objectMeta) {
        mainGroup.scale.setScalar(objectMeta.defaultScale);
      }
    };

    // Keep track of what object ID is loaded locally
    let currentlyLoadedObjectId = '';

    // --- Raycasting (Hover & Selection) ---
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const checkIntersects = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);

      // Intersect child elements
      const intersects = raycaster.intersectObjects(mainGroup.children, true);

      if (intersects.length > 0) {
        let currentObj: THREE.Object3D | null = intersects[0].object;
        while (currentObj && currentObj !== mainGroup) {
          if (currentObj.userData?.partId) {
            return currentObj.userData.partId;
          }
          currentObj = currentObj.parent;
        }
      }
      return null;
    };

    const onMouseMove = (e: MouseEvent) => {
      const hoveredPartId = checkIntersects(e.clientX, e.clientY);
      if (hoveredPartId) {
        onHoverPart(hoveredPartId);
        const currentObjMeta = HOLOGRAPHIC_OBJECTS.find(o => o.id === stateRef.current.selectedObjectId);
        const partMeta = currentObjMeta?.parts.find(p => p.id === hoveredPartId);
        setHoveredPartName(partMeta ? partMeta.name : hoveredPartId);
      } else {
        onHoverPart(null);
        setHoveredPartName(null);
      }
    };

    const onClick = (e: MouseEvent) => {
      const clickedPartId = checkIntersects(e.clientX, e.clientY);
      if (clickedPartId) {
        onClickPart(clickedPartId);
      }
    };

    container.addEventListener('mousemove', onMouseMove);
    container.addEventListener('click', onClick);

    // --- Smooth Physics & Inertia States ---
    const physics = {
      rotation: new THREE.Euler(0.3, 0.5, 0),
      velocity: new THREE.Vector3(0, 0, 0),
      position: new THREE.Vector3(0, 0, 0),
      targetRotation: new THREE.Euler(0.3, 0.5, 0),
      targetPosition: new THREE.Vector3(0, 0, 0),
    };

    // Camera / Zoom physics variables
    const cameraPhysics = {
      distance: 7.5,
      targetDistance: 7.5,
    };

    let smoothedDistance = 0;
    let initialHandDistance: number | null = null;
    let initialGestureZoomFactor = 1.0;
    let gestureZoomFactor = 1.0;

    let previousHandX = 0;
    let previousHandY = 0;
    let rotateVelocityX = 0;
    let rotateVelocityY = 0;

    // Quality scaling adaptive variables
    let consecutiveLowFpsFrames = 0;
    let isLowPerformanceMode = false;

    // --- Frame Rendering Loop ---
    let frameId: number;
    let clock = new THREE.Clock();

    const tick = () => {
      const tickStart = performance.now();
      const delta = Math.min(clock.getDelta(), 0.1); // Guard against giant delta jumps when tab is inactive
      const time = clock.getElapsedTime();
      const state = stateRef.current;

      // --- 1. Dynamic Object Switch Detection (Without tearing down WebGL renderer!) ---
      if (currentlyLoadedObjectId !== state.selectedObjectId) {
        initObject(state.selectedObjectId);
        applyHolographicGlowEffects(mainGroup);
        currentlyLoadedObjectId = state.selectedObjectId;
        // Reset gesture zoom factor for new object
        gestureZoomFactor = 1.0;
        cameraPhysics.distance = 7.5;
        cameraPhysics.targetDistance = 7.5;
      }

      // --- 2. Adaptive Quality Scaling ---
      const currentFps = 1.0 / delta;
      if (currentFps < 42) {
        consecutiveLowFpsFrames++;
        if (consecutiveLowFpsFrames > 120 && !isLowPerformanceMode) {
          isLowPerformanceMode = true;
          renderer.setPixelRatio(1.0); // Reduce rendering pixels slightly
          particles.visible = false; // Turn off expensive particle clouds to keep lag to 0!
          // Hide outer glow shells for maximum GPU memory saving
          mainGroup.traverse(child => {
            if (child.name === 'glowShell' || child.userData.isGlowShell) {
              child.visible = false;
            }
          });
        }
      } else {
        consecutiveLowFpsFrames = Math.max(0, consecutiveLowFpsFrames - 1);
      }

      // --- 3. Slicing Plane Position (Cross Section) ---
      if (state.isCrossSectionEnabled) {
        clipPlane.constant = state.crossSectionSlice * 2.0;
      } else {
        clipPlane.constant = 10.0; // Pushed outside of boundary
      }

      // --- 4. Holographic X-Ray & Dynamic High Emissivity Highlight Pulses ---
      objectPartsMap.forEach((partObj, partId) => {
        const isSelected = state.activePartId === partId;
        const opacityMultiplier = state.isXRayMode ? state.xRayOpacity : 1.0;

        partObj.traverse((child) => {
          if (child instanceof THREE.Mesh && child.material) {
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            mats.forEach(mat => {
              if (mat instanceof THREE.MeshStandardMaterial || mat instanceof THREE.MeshBasicMaterial) {
                mat.transparent = true;
                
                let baseOp = 0.65;
                if (partId === 'crust') baseOp = 0.45;
                if (partId === 'inner_core') baseOp = 0.95;
                if (partId === 'nucleus') baseOp = 0.9;
                if (partId === 'electron_cloud') baseOp = 0.65;

                mat.opacity = baseOp * opacityMultiplier;

                // Glowing pulse on current selection target
                if (isSelected) {
                  mat.opacity = Math.min(1.0, mat.opacity + 0.35 + Math.sin(time * 12) * 0.15);
                  if ('emissive' in mat) {
                    mat.emissive.set('#00f0ff');
                    mat.emissiveIntensity = 5.0 + Math.sin(time * 8) * 1.5;
                  }
                } else {
                  // Reset highlight emissive
                  if ('emissive' in mat && partId !== 'inner_core' && partId !== 'nucleus' && state.selectedObjectId === 'earth') {
                    mat.emissive.set('#000000');
                    mat.emissiveIntensity = 0;
                  }
                }
              }
            });
          }
        });
      });

      // --- 5. Exploded View Offsets (Silky LERP transition) ---
      const objMeta = HOLOGRAPHIC_OBJECTS.find(o => o.id === state.selectedObjectId);
      if (objMeta) {
        objMeta.parts.forEach(partMeta => {
          const partObj = objectPartsMap.get(partMeta.id);
          if (partObj) {
            const targetOffset = new THREE.Vector3(
              partMeta.offset[0] * state.explodedAmount,
              partMeta.offset[1] * state.explodedAmount,
              partMeta.offset[2] * state.explodedAmount
            );
            partObj.position.lerp(targetOffset, 0.15); // Faster, snappier LERP interpolation
          }
        });
      }

      // --- 6. Special Dynamic Object Animations ---

      // A. Earth Atmosphere scanning glowing trails
      if (state.selectedObjectId === 'earth') {
        scanRing.position.y = Math.sin(time * 0.8) * 1.8;
        scanRing.scale.setScalar(1.0 + Math.sin(time * 2.5) * 0.035);
      } else {
        scanRing.position.y = -20; // Hide
      }

      // B. Quantum Atom: Orbit path electrons
      if (state.selectedObjectId === 'atom') {
        const atomCloud = objectPartsMap.get('electron_cloud');
        if (atomCloud && atomCloud.userData?.electronsList) {
          const electrons = atomCloud.userData.electronsList as THREE.Mesh[];
          electrons.forEach((elec, index) => {
            const theta = time * (2.2 + index * 0.5);
            const a = 1.8;
            const b = 1.0;
            const x = a * Math.cos(theta);
            const z = b * Math.sin(theta);

            elec.position.set(x, 0, z);

            // Orbit path rotations
            if (index === 0) elec.position.applyEuler(new THREE.Euler(0, Math.PI / 4, 0));
            if (index === 1) elec.position.applyEuler(new THREE.Euler(Math.PI / 3, 0, 0));
            if (index === 2) {
              elec.position.applyEuler(new THREE.Euler(0, -Math.PI / 4, Math.PI / 6));
            }
          });
        }
      }

      // C. Heartbeat pulsing animation
      if (state.selectedObjectId === 'heart') {
        const heartBeatScale = 1.0 + 
          (Math.max(0, Math.sin(time * 4.5)) * 0.15) + 
          (Math.max(0, Math.sin(time * 4.5 - 0.4)) * 0.1);
        mainGroup.scale.setScalar(objMeta ? objMeta.defaultScale * heartBeatScale : heartBeatScale);

        const valvesObj = objectPartsMap.get('valves');
        if (valvesObj) {
          valvesObj.scale.setScalar(0.92 + Math.sin(time * 10) * 0.08);
        }
      }

      // D. DNA rotating double helix
      if (state.selectedObjectId === 'dna') {
        const backbone = objectPartsMap.get('sugar_phosphate_backbone');
        if (backbone) {
          backbone.rotation.y = time * 0.35;
        }
      }

      // E. Solar System planetary orbits
      if (state.selectedObjectId === 'solar_system') {
        const sunObj = objectPartsMap.get('sun');
        if (sunObj && sunObj.userData?.planetsList) {
          const planets = sunObj.userData.planetsList as { id: string; mesh: THREE.Group; radius: number; speed: number; angle: number }[];
          planets.forEach(p => {
            p.angle += delta * p.speed * state.rotationSpeed * 3.0;
            const planetMesh = p.mesh.children[1]; // Planet sphere
            if (planetMesh) {
              planetMesh.position.set(
                p.radius * Math.cos(p.angle),
                0,
                p.radius * Math.sin(p.angle)
              );
            }

            const verticalTarget = p.id === 'mercury' ? 0.4 : p.id === 'venus' ? -0.4 : p.id === 'mars' ? 0.8 : 0;
            const targetY = verticalTarget * state.explodedAmount;
            p.mesh.position.y = THREE.MathUtils.lerp(p.mesh.position.y, targetY, 0.15);
          });
        }
      }

      // --- 7. Gesture Mapping with Spring Inertia ---
      const gest = state.gestureState;

      // Smoothed hand coordinate mapping (Exponential decay)
      physics.targetPosition.set(gest.handX * 2.2, gest.handY * 1.6, (1 - gest.handZ) * 2.0 - 1.0);
      physics.position.lerp(physics.targetPosition, 0.1); // Fast 10% interpolation

      // Position attachment: if grabbing/pinching, the hologram physically attaches to hand coordinates.
      // Otherwise, it smoothly glides back to the center of the UI scanning rings.
      if (gest.isGrabbing || gest.isPinching) {
        mainGroup.position.lerp(physics.position, 0.15);
      } else {
        mainGroup.position.lerp(new THREE.Vector3(0, 0, 0), 0.1);
      }

      // Direct hand wrist rotation roll mapping
      if (gest.isGrabbing || gest.isPinching) {
        if (gest.wristRotation !== undefined) {
          physics.targetRotation.z = gest.wristRotation;
        }
      } else {
        // Smoothly return wrist roll to 0 when released
        physics.targetRotation.z = THREE.MathUtils.lerp(physics.targetRotation.z, 0, 0.1);
      }

      // Grabbing hand spin interaction with physical momentum
      if (gest.isGrabbing || gest.isPinching) {
        // Compute delta movement of the hand relative to previous frame
        const dx = gest.handX - previousHandX;
        const dy = gest.handY - previousHandY;

        rotateVelocityY = dx * 0.16; // Map hand drag speed to rotation inertia
        rotateVelocityX = -dy * 0.16;

        physics.targetRotation.y += rotateVelocityY;
        physics.targetRotation.x += rotateVelocityX;
      } else {
        // Friction dampening (5% decay per frame)
        rotateVelocityY *= 0.95;
        rotateVelocityX *= 0.95;

        physics.targetRotation.y += rotateVelocityY;
        physics.targetRotation.x += rotateVelocityX;

        // Resume stable cinematic auto-rotation once swipe flick settles
        if (state.isAutoRotating && Math.abs(rotateVelocityY) < 0.001) {
          physics.targetRotation.y += delta * state.rotationSpeed * 0.8;
        }
      }

      previousHandX = gest.handX;
      previousHandY = gest.handY;

      // Spring LERP to rotation targets to eliminate tracking jitters
      physics.rotation.x = THREE.MathUtils.lerp(physics.rotation.x, physics.targetRotation.x, 0.12);
      physics.rotation.y = THREE.MathUtils.lerp(physics.rotation.y, physics.targetRotation.y, 0.12);
      physics.rotation.z = THREE.MathUtils.lerp(physics.rotation.z, physics.targetRotation.z, 0.12);

      mainGroup.rotation.copy(physics.rotation);

      // 1. Two-Hand continuous zoom calculations with temporal smoothing and dead zone
      if (gest.isTwoHands && gest.twoHandDistance != null) {
        const rawDistance = gest.twoHandDistance;
        if (initialHandDistance === null) {
          smoothedDistance = rawDistance;
          initialHandDistance = rawDistance;
          initialGestureZoomFactor = gestureZoomFactor;
        } else {
          // Dynamic low-pass temporal filtering (EMA) for maximum stability
          const alpha = 0.12;
          smoothedDistance = smoothedDistance + alpha * (rawDistance - smoothedDistance);
          
          const deltaDist = smoothedDistance - initialHandDistance;
          // Dead zone of 0.02
          if (Math.abs(deltaDist) > 0.02) {
            const speed = Math.abs(deltaDist);
            const sensitivity = 2.5 * (1.0 + speed * 4.0); // adaptive sensitivity
            const change = (deltaDist - Math.sign(deltaDist) * 0.02) * sensitivity;
            gestureZoomFactor = THREE.MathUtils.clamp(initialGestureZoomFactor + change, 0.4, 3.5);
          }
        }
      } else {
        // Reset when hands are released, but preserve the last gestureZoomFactor to prevent sudden jumps
        initialHandDistance = null;
      }

      // Compute combined target camera distance (Base distance: 7.5. Larger zoomLevel = closer camera)
      const baseTargetDistance = 7.5 / state.zoomLevel;
      // Combine with two-hand gesture zoom factor
      cameraPhysics.targetDistance = THREE.MathUtils.clamp(baseTargetDistance / gestureZoomFactor, 2.5, 15.0);

      // Smoothly interpolate the camera's actual distance (LERP)
      cameraPhysics.distance = THREE.MathUtils.lerp(cameraPhysics.distance, cameraPhysics.targetDistance, 0.1);

      // Update camera position
      camera.position.set(0, 0, cameraPhysics.distance);
      camera.lookAt(new THREE.Vector3(0, 0, 0));

      // 2. Direct DOM mutation of the holographic Zoom HUD overlay for 0ms lag
      if (zoomHUDRef.current) {
        if (gest.isTwoHands) {
          zoomHUDRef.current.style.opacity = '1';
          
          const labelEl = document.getElementById('zoom-label');
          const progressEl = document.getElementById('zoom-progress');
          const spanValEl = document.getElementById('zoom-span-val');
          const factorValEl = document.getElementById('zoom-factor-val');
          
          const rawDist = gest.twoHandDistance ?? 0;
          const displayFactor = state.zoomLevel * gestureZoomFactor;
          
          if (labelEl) {
            const smoothedDelta = smoothedDistance - (initialHandDistance ?? smoothedDistance);
            if (Math.abs(smoothedDelta) > 0.02) {
              labelEl.textContent = smoothedDelta > 0 ? "ZOOM IN [EXPAND]" : "ZOOM OUT [COMPRESS]";
              labelEl.className = "text-emerald-400 font-bold uppercase tracking-widest text-[11px] animate-pulse";
            } else {
              labelEl.textContent = "ZOOM LOCKED [STABLE]";
              labelEl.className = "text-cyan-400 font-bold uppercase tracking-widest text-[11px]";
            }
          }
          
          if (progressEl) {
            const percent = ((displayFactor - 0.4) / (3.5 - 0.4)) * 100;
            progressEl.style.width = `${Math.min(100, Math.max(0, percent))}%`;
            
            const smoothedDelta = smoothedDistance - (initialHandDistance ?? smoothedDistance);
            progressEl.className = Math.abs(smoothedDelta) > 0.02 ? "bg-emerald-400 h-full transition-all duration-75" : "bg-cyan-400 h-full transition-all duration-75";
          }
          
          if (spanValEl) {
            spanValEl.textContent = rawDist.toFixed(2);
          }
          if (factorValEl) {
            factorValEl.textContent = displayFactor.toFixed(2);
          }
        } else {
          zoomHUDRef.current.style.opacity = '0';
        }
      }

      // Apply base object scales to mainGroup
      if (state.selectedObjectId === 'heart') {
        const heartBeatScale = 1.0 + 
          (Math.max(0, Math.sin(time * 4.5)) * 0.15) + 
          (Math.max(0, Math.sin(time * 4.5 - 0.4)) * 0.1);
        mainGroup.scale.setScalar((objMeta?.defaultScale || 1.6) * heartBeatScale);
      } else {
        mainGroup.scale.setScalar(objMeta?.defaultScale || 1.0);
      }

      // Rotate grid, environment particles, and tech gimbal rings
      gridHelper.rotation.y = time * 0.025;
      particles.rotation.y = time * 0.015;
      particles.rotation.x = time * 0.007;

      techGimbalGroup.rotation.y = time * 0.35;
      techGimbalGroup.rotation.x = Math.sin(time * 0.25) * 0.12;

      // Laser Pointer tracking stream
      if (state.isLaserPointerActive) {
        laserMaterial.opacity = THREE.MathUtils.lerp(laserMaterial.opacity, 0.85, 0.15);
        const positionArray = laserLine.geometry.attributes.position.array as Float32Array;
        
        positionArray[0] = physics.position.x;
        positionArray[1] = physics.position.y;
        positionArray[2] = physics.position.z + 1.0;

        positionArray[3] = mainGroup.position.x;
        positionArray[4] = mainGroup.position.y;
        positionArray[5] = mainGroup.position.z;
        laserLine.geometry.attributes.position.needsUpdate = true;
      } else {
        laserMaterial.opacity = THREE.MathUtils.lerp(laserMaterial.opacity, 0.0, 0.15);
      }

      renderer.render(scene, camera);

      // Record performance metrics for the Developer panel
      const frameDuration = performance.now() - tickStart;
      (window as any)._renderFrameTime = frameDuration;
      (window as any)._renderFps = Math.round(1.0 / delta);
      (window as any)._threeInfo = {
        drawCalls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
      };

      frameId = requestAnimationFrame(tick);
    };

    tick();

    // --- Container Resize Observer ---
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    // --- Comprehensive Memory Cleanup on Unmount ---
    return () => {
      cancelAnimationFrame(frameId);
      container.removeEventListener('mousemove', onMouseMove);
      container.removeEventListener('click', onClick);
      resizeObserver.disconnect();
      renderer.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
      scanRingGeom.dispose();
      scanRingMat.dispose();
      laserGeometry.dispose();
      laserMaterial.dispose();
      gridHelper.geometry.dispose();
      techRing1Geom.dispose();
      techRing1Mat.dispose();
      techRing2Geom.dispose();
      techRing2Mat.dispose();
      
      // Clear object and dispose recursive assets
      clearObject();
    };
  }, []); // Run ONCE to prevent WebGL Context Recreation Stutter!

  return (
    <div ref={mountRef} className="relative w-full h-full cursor-crosshair overflow-hidden">
      
      {/* Central vignette overlay background directly behind the hologram to boost visual contrast */}
      <div 
        className="absolute inset-0 pointer-events-none transition-opacity duration-1000"
        style={{
          background: 'radial-gradient(circle at center, rgba(1, 11, 26, 0.65) 0%, rgba(1, 11, 26, 0.35) 45%, rgba(1, 11, 26, 0.0) 80%)',
          zIndex: 0
        }}
      />

      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full bg-transparent z-[1]" />
      
      {/* 2-Hand Holographic Zoom Overlay */}
      <div 
        ref={zoomHUDRef} 
        className="absolute pointer-events-none left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity duration-300 flex flex-col items-center justify-center font-mono z-30"
      >
        <div className="border border-cyan-500/40 bg-slate-950/90 rounded-xl p-4 flex flex-col items-center backdrop-blur-md shadow-2xl shadow-cyan-500/25 min-w-[220px]">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span id="zoom-label" className="text-cyan-400 font-bold uppercase tracking-widest text-[11px]">ZOOM ACTIVE</span>
          </div>
          
          <div className="w-full bg-cyan-950/40 border border-cyan-500/20 rounded h-1.5 my-2.5 overflow-hidden">
            <div id="zoom-progress" className="bg-cyan-400 h-full w-[50%] transition-all duration-75" />
          </div>
          
          <div className="flex justify-between w-full text-[9px] text-cyan-500/80">
            <span>SPAN: <span id="zoom-span-val">0.00</span>m</span>
            <span>FACTOR: <span id="zoom-factor-val">1.00</span>x</span>
          </div>
        </div>
      </div>
      
      {/* Dynamic Floating Label Overlay */}
      {hoveredPartName && (
        <div 
          className="absolute pointer-events-none text-cyan-400 font-mono text-xs px-2.5 py-1.5 bg-slate-900/90 border border-cyan-500/50 rounded-md backdrop-blur-md shadow-lg shadow-cyan-500/30 animate-fade-in z-20"
          style={{
            left: '50%',
            top: '20%',
            transform: 'translate(-50%, -50%)'
          }}
        >
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />
            <span className="uppercase tracking-widest text-[9px] text-cyan-500 font-black">HOVER TARGET:</span>
            <span className="font-bold text-white tracking-wider">{hoveredPartName}</span>
          </div>
        </div>
      )}
    </div>
  );
}
