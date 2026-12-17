"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  Eye,
  EyeOff,
  Sun,
  RotateCw,
  Box,
  Compass,
  Layers,
  Maximize2,
  Download,
} from "lucide-react";
import type { ArchitecturalProject, RoomSpec } from "@/data/projects";

interface Model3DViewerProps {
  project: ArchitecturalProject;
  selectedRoomId: string | null;
  onSelectRoom: (roomId: string | null) => void;
  customModelUrl?: string;
  customModelFileName?: string;
}

type CameraPreset = "iso" | "top" | "front" | "courtyard";

const floorColors: Record<RoomSpec["floorMaterial"], number> = {
  oak: 0xd5b282,
  stone: 0xdcd9cf,
  tile: 0xe6e4de,
  grass: 0x5c9e47,
  water: 0x38bdf8,
  concrete: 0xb0b5b0,
};

export default function Model3DViewer({
  project,
  selectedRoomId,
  onSelectRoom,
  customModelUrl,
  customModelFileName,
}: Model3DViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [showRoof, setShowRoof] = useState(false);
  const [wireframeMode, setWireframeMode] = useState(false);
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [sunProgress, setSunProgress] = useState(58);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("iso");
  const [modelStatus, setModelStatus] = useState<
    "ready" | "loading" | "error"
  >(customModelUrl ? "loading" : "ready");

  const webglSupported = useSyncExternalStore(
    () => () => {},
    () => {
      try {
        const canvas = document.createElement("canvas");
        return !!(
          window.WebGLRenderingContext &&
          (canvas.getContext("webgl2") || canvas.getContext("webgl"))
        );
      } catch {
        return false;
      }
    },
    () => true
  );
  const webglError = webglSupported
    ? null
    : "WebGL 3D context is unavailable in this browser environment.";

  const roofGroupRef = useRef<THREE.Group | null>(null);
  const waterMeshRef = useRef<THREE.Mesh[]>([]);
  const roomMeshesRef = useRef<Map<string, THREE.Mesh>>(new Map());
  const sunLightRef = useRef<THREE.DirectionalLight | null>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const targetCamPosRef = useRef<THREE.Vector3 | null>(null);
  const targetLookAtRef = useRef<THREE.Vector3 | null>(null);
  const solidMaterialsRef = useRef<
    Array<{
      mesh: THREE.Mesh;
      solidMat: THREE.Material | THREE.Material[];
      wireMat: THREE.Material;
    }>
  >([]);
  const edgeLinesRef = useRef<THREE.LineSegments[]>([]);
  const onSelectRoomRef = useRef(onSelectRoom);
  const selectedRoomIdRef = useRef(selectedRoomId);
  const autoOrbitRef = useRef(autoOrbit);

  useEffect(() => {
    onSelectRoomRef.current = onSelectRoom;
  }, [onSelectRoom]);

  useEffect(() => {
    selectedRoomIdRef.current = selectedRoomId;
  }, [selectedRoomId]);

  useEffect(() => {
    autoOrbitRef.current = autoOrbit;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoOrbit;
    }
  }, [autoOrbit]);

  const computePresetCamera = (
    preset: CameraPreset,
    proj: ArchitecturalProject
  ) => {
    const cx = customModelUrl ? 0 : proj.cadWidth / 2;
    const cz = customModelUrl ? 0 : proj.cadDepth / 2;
    const span = customModelUrl ? 18 : Math.max(proj.cadWidth, proj.cadDepth);

    switch (preset) {
      case "top":
        return {
          pos: new THREE.Vector3(cx, span * 1.35, cz + 0.01),
          look: new THREE.Vector3(cx, 0, cz),
        };
      case "front":
        return {
          pos: new THREE.Vector3(cx, span * 0.42, cz + span * 1.15),
          look: new THREE.Vector3(cx, 1.2, cz),
        };
      case "courtyard":
        return {
          pos: new THREE.Vector3(cx - span * 0.48, span * 0.36, cz + span * 0.72),
          look: new THREE.Vector3(cx, 1.0, cz),
        };
      case "iso":
      default:
        return {
          pos: new THREE.Vector3(
            cx + span * 0.88,
            span * 0.74,
            cz + span * 0.88
          ),
          look: new THREE.Vector3(cx, 0.8, cz),
        };
    }
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !webglSupported) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111714);
    scene.fog = new THREE.FogExp2(0x111714, 0.011);

    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.2,
      200
    );
    cameraRef.current = camera;

    const initial = computePresetCamera("iso", project);
    camera.position.copy(initial.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(initial.look);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 5;
    controls.maxDistance = 65;
    controls.autoRotate = autoOrbitRef.current;
    controls.autoRotateSpeed = 0.65;
    controls.update();
    controlsRef.current = controls;

    const hemiLight = new THREE.HemisphereLight(0xf8faf5, 0x2f3b32, 0.95);
    scene.add(hemiLight);
    hemiLightRef.current = hemiLight;

    const cx = customModelUrl ? 0 : project.cadWidth / 2;
    const cz = customModelUrl ? 0 : project.cadDepth / 2;

    const sunLight = new THREE.DirectionalLight(0xfff4df, 2.1);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 75;
    const d = (customModelUrl ? 18 : Math.max(project.cadWidth, project.cadDepth)) * 0.95;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0004;
    sunLight.target.position.set(cx, 0, cz);
    scene.add(sunLight);
    scene.add(sunLight.target);
    sunLightRef.current = sunLight;

    const fillLight = new THREE.DirectionalLight(0x9bd7b2, 0.48);
    fillLight.position.set(-14, 10, -12);
    scene.add(fillLight);

    const groundPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 140),
      new THREE.MeshStandardMaterial({ color: 0x171f1a, roughness: 0.95 })
    );
    groundPlane.rotation.x = -Math.PI / 2;
    groundPlane.position.set(cx, -0.36, cz);
    groundPlane.receiveShadow = true;
    scene.add(groundPlane);

    const gridHelper = new THREE.GridHelper(64, 64, 0x2db32d, 0x243229);
    gridHelper.position.set(cx, -0.34, cz);
    (gridHelper.material as THREE.Material).transparent = true;
    (gridHelper.material as THREE.Material).opacity = 0.42;
    scene.add(gridHelper);

    const wireMatWall = new THREE.MeshBasicMaterial({
      color: 0x16241c,
      transparent: true,
      opacity: 0.35,
    });
    const wireMatAccent = new THREE.MeshBasicMaterial({
      color: 0x2db32d,
      wireframe: true,
      transparent: true,
      opacity: 0.55,
    });

    solidMaterialsRef.current = [];
    edgeLinesRef.current = [];
    roomMeshesRef.current.clear();
    waterMeshRef.current = [];
    roofGroupRef.current = null;

    const registerMesh = (
      mesh: THREE.Mesh,
      useAccentWire = false,
      addEdges = true
    ) => {
      solidMaterialsRef.current.push({
        mesh,
        solidMat: mesh.material,
        wireMat: useAccentWire ? wireMatAccent : wireMatWall,
      });
      if (addEdges) {
        const edges = new THREE.EdgesGeometry(mesh.geometry, 25);
        const line = new THREE.LineSegments(
          edges,
          new THREE.LineBasicMaterial({
            color: 0x6ee77a,
            transparent: true,
            opacity: 0.2,
          })
        );
        mesh.add(line);
        edgeLinesRef.current.push(line);
      }
    };

    let disposed = false;

    if (customModelUrl) {
      // Load custom .glb / .gltf architectural model
      queueMicrotask(() => {
        if (!disposed) setModelStatus("loading");
      });

      const loader = new GLTFLoader();
      loader.load(
        customModelUrl,
        (gltf) => {
          if (disposed) return;
          const root = gltf.scene;

          // Normalize scale & center on the architectural site pad
          const box = new THREE.Box3().setFromObject(root);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);

          const maxHoriz = Math.max(size.x, size.z, 0.01);
          const targetSpan = 14;
          const scaleFactor = targetSpan / maxHoriz;
          root.scale.setScalar(scaleFactor);

          root.position.set(
            -center.x * scaleFactor,
            -box.min.y * scaleFactor,
            -center.z * scaleFactor
          );

          root.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) {
              const mesh = obj as THREE.Mesh;
              mesh.castShadow = true;
              mesh.receiveShadow = true;
              registerMesh(mesh, true, false);
            }
          });

          const plinth = new THREE.Mesh(
            new THREE.BoxGeometry(18, 0.35, 18),
            new THREE.MeshStandardMaterial({ color: 0xd6d8d2, roughness: 0.85 })
          );
          plinth.position.set(0, -0.175, 0);
          plinth.receiveShadow = true;
          scene.add(plinth);
          scene.add(root);
          setModelStatus("ready");
        },
        undefined,
        () => {
          if (!disposed) setModelStatus("error");
        }
      );
    } else {
      queueMicrotask(() => {
        if (!disposed) setModelStatus("ready");
      });

      // Procedural architectural model from project geometry
      const plinthMat = new THREE.MeshStandardMaterial({
        color: 0xd6d8d2,
        roughness: 0.85,
      });
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(
          project.cadWidth + 1.4,
          0.35,
          project.cadDepth + 1.4
        ),
        plinthMat
      );
      plinth.position.set(cx, -0.175, cz);
      plinth.receiveShadow = true;
      plinth.castShadow = true;
      scene.add(plinth);

      const wallPlasterMat = new THREE.MeshStandardMaterial({
        color: 0xf4f2ec,
        roughness: 0.78,
      });
      const timberMat = new THREE.MeshStandardMaterial({
        color: 0xa67449,
        roughness: 0.65,
      });
      const fabricMat = new THREE.MeshStandardMaterial({
        color: 0xd9d2c5,
        roughness: 0.88,
      });
      const darkTrimMat = new THREE.MeshStandardMaterial({
        color: 0x232a25,
        roughness: 0.45,
        metalness: 0.35,
      });

      project.rooms.forEach((room) => {
        const isWater = room.floorMaterial === "water";
        const slabHeight = isWater ? 0.08 : 0.12;
        const floorMat = new THREE.MeshStandardMaterial({
          color: floorColors[room.floorMaterial],
          roughness: isWater ? 0.15 : 0.72,
          metalness: isWater ? 0.25 : 0.05,
          transparent: isWater,
          opacity: isWater ? 0.86 : 1,
        });

        const floorMesh = new THREE.Mesh(
          new THREE.BoxGeometry(room.w - 0.04, slabHeight, room.d - 0.04),
          floorMat
        );
        floorMesh.position.set(
          room.x + room.w / 2,
          isWater ? 0.02 : 0.06,
          room.z + room.d / 2
        );
        floorMesh.receiveShadow = true;
        floorMesh.userData.roomId = room.id;
        scene.add(floorMesh);

        roomMeshesRef.current.set(room.id, floorMesh);
        registerMesh(floorMesh, isWater, false);

        if (isWater) {
          waterMeshRef.current.push(floorMesh);
        }

        (room.furniture ?? []).forEach((item) => {
          const fGroup = new THREE.Group();
          fGroup.position.set(item.x, 0.12, item.z);

          let body: THREE.Mesh;
          if (item.type === "bed") {
            body = new THREE.Mesh(
              new THREE.BoxGeometry(item.w, 0.42, item.d),
              fabricMat
            );
            body.position.y = 0.21;
            const headboard = new THREE.Mesh(
              new THREE.BoxGeometry(item.w, 0.85, 0.14),
              timberMat
            );
            headboard.position.set(0, 0.425, -item.d / 2 + 0.07);
            fGroup.add(headboard);
            registerMesh(headboard, true, false);
          } else if (item.type === "sofa") {
            body = new THREE.Mesh(
              new THREE.BoxGeometry(item.w, 0.45, item.d),
              fabricMat
            );
            body.position.y = 0.225;
            const back = new THREE.Mesh(
              new THREE.BoxGeometry(item.w, 0.35, 0.22),
              fabricMat
            );
            back.position.set(0, 0.52, -item.d / 2 + 0.11);
            fGroup.add(back);
            registerMesh(back, true, false);
          } else if (item.type === "island" || item.type === "dining") {
            body = new THREE.Mesh(
              new THREE.BoxGeometry(item.w, 0.78, item.d),
              timberMat
            );
            body.position.y = 0.39;
          } else if (item.type === "lounger") {
            body = new THREE.Mesh(
              new THREE.BoxGeometry(item.w, 0.28, item.d),
              fabricMat
            );
            body.position.y = 0.14;
          } else {
            body = new THREE.Mesh(
              new THREE.BoxGeometry(item.w, 0.72, item.d),
              timberMat
            );
            body.position.y = 0.36;
          }

          body.castShadow = true;
          body.receiveShadow = true;
          body.userData.roomId = room.id;
          fGroup.add(body);
          registerMesh(body, true, false);
          scene.add(fGroup);
        });
      });

      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0x9bd7f5,
        transparent: true,
        opacity: 0.38,
        roughness: 0.1,
        metalness: 0.1,
      });

      project.walls.forEach((wall) => {
        const dx = wall.x2 - wall.x1;
        const dz = wall.z2 - wall.z1;
        const len = Math.hypot(dx, dz);
        if (len < 0.05) return;

        const angle = Math.atan2(dz, dx);
        const h = wall.height ?? 3.0;
        const t = wall.thickness ?? 0.2;
        const winRatio = wall.windowRatio ?? 0;

        const wallGroup = new THREE.Group();
        wallGroup.position.set(
          (wall.x1 + wall.x2) / 2,
          0.12,
          (wall.z1 + wall.z2) / 2
        );
        wallGroup.rotation.y = -angle;

        if (winRatio > 0 && len > 1.8) {
          const glassLen = len * winRatio;
          const sideLen = (len - glassLen) / 2;
          const sillH = h > 2.2 ? 0.7 : 0.25;
          const headH = 0.45;
          const glassH = Math.max(0.8, h - sillH - headH);

          [-1, 1].forEach((dir) => {
            const pier = new THREE.Mesh(
              new THREE.BoxGeometry(sideLen, h, t),
              wallPlasterMat
            );
            pier.position.set(dir * (glassLen / 2 + sideLen / 2), h / 2, 0);
            pier.castShadow = true;
            pier.receiveShadow = true;
            wallGroup.add(pier);
            registerMesh(pier);
          });

          const sill = new THREE.Mesh(
            new THREE.BoxGeometry(glassLen, sillH, t),
            wallPlasterMat
          );
          sill.position.set(0, sillH / 2, 0);
          sill.castShadow = true;
          sill.receiveShadow = true;
          wallGroup.add(sill);
          registerMesh(sill);

          const header = new THREE.Mesh(
            new THREE.BoxGeometry(glassLen, headH, t),
            wallPlasterMat
          );
          header.position.set(0, h - headH / 2, 0);
          header.castShadow = true;
          header.receiveShadow = true;
          wallGroup.add(header);
          registerMesh(header);

          const pane = new THREE.Mesh(
            new THREE.BoxGeometry(glassLen, glassH, t * 0.25),
            glassMat
          );
          pane.position.set(0, sillH + glassH / 2, 0);
          wallGroup.add(pane);

          const mullion = new THREE.Mesh(
            new THREE.BoxGeometry(0.08, glassH, t * 0.6),
            darkTrimMat
          );
          mullion.position.set(0, sillH + glassH / 2, 0);
          wallGroup.add(mullion);
        } else {
          const solidWall = new THREE.Mesh(
            new THREE.BoxGeometry(len, h, t),
            wallPlasterMat
          );
          solidWall.position.y = h / 2;
          solidWall.castShadow = true;
          solidWall.receiveShadow = true;
          wallGroup.add(solidWall);
          registerMesh(solidWall);
        }

        scene.add(wallGroup);
      });

      const roofGroup = new THREE.Group();
      const roofSlabMat = new THREE.MeshStandardMaterial({
        color: 0x333c36,
        roughness: 0.7,
      });
      const roofTimberMat = new THREE.MeshStandardMaterial({
        color: 0x8a5f3b,
        roughness: 0.65,
      });

      project.rooms
        .filter((r) => r.hasRoof)
        .forEach((r) => {
          const yBase = (r.wallHeight ?? 3.15) + 0.12;
          const slab = new THREE.Mesh(
            new THREE.BoxGeometry(r.w + 0.4, 0.22, r.d + 0.4),
            roofSlabMat
          );
          slab.position.set(r.x + r.w / 2, yBase + 0.11, r.z + r.d / 2);
          slab.castShadow = true;
          slab.receiveShadow = true;
          roofGroup.add(slab);
          registerMesh(slab, true);
        });

      if (project.roofStyle === "mixed-gable") {
        const gable = new THREE.Mesh(
          new THREE.ConeGeometry(3.6, 2.2, 4),
          roofTimberMat
        );
        gable.rotation.y = Math.PI / 4;
        gable.position.set(9.75, 4.7, 3.0);
        gable.castShadow = true;
        roofGroup.add(gable);
        registerMesh(gable, true);
      } else if (project.roofStyle === "monumental-cantilever") {
        const upperBox = new THREE.Mesh(
          new THREE.BoxGeometry(11.5, 2.6, 8.2),
          new THREE.MeshStandardMaterial({ color: 0x9aa09a, roughness: 0.85 })
        );
        upperBox.position.set(8.5, 5.0, 6.2);
        upperBox.castShadow = true;
        upperBox.receiveShadow = true;
        roofGroup.add(upperBox);
        registerMesh(upperBox, true);
      }

      roofGroup.visible = showRoof;
      scene.add(roofGroup);
      roofGroupRef.current = roofGroup;

      const trunkMat = new THREE.MeshStandardMaterial({
        color: 0x6b4f35,
        roughness: 0.9,
      });
      const foliageMat = new THREE.MeshStandardMaterial({
        color: 0x3b8c3b,
        roughness: 0.8,
      });

      project.trees.forEach((tree) => {
        const s = tree.scale ?? 1;
        const tGroup = new THREE.Group();
        tGroup.position.set(tree.x, 0, tree.z);

        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11 * s, 0.16 * s, 1.8 * s, 8),
          trunkMat
        );
        trunk.position.y = 0.9 * s;
        trunk.castShadow = true;
        tGroup.add(trunk);

        const canopy = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.95 * s, 1),
          foliageMat
        );
        canopy.position.y = 2.2 * s;
        canopy.castShadow = true;
        tGroup.add(canopy);

        scene.add(tGroup);
      });
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const handlePointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (customModelUrl) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const pickables = Array.from(roomMeshesRef.current.values());
      const hits = raycaster.intersectObjects(pickables, false);
      if (hits.length > 0) {
        const roomId = hits[0].object.userData.roomId as string | undefined;
        if (roomId) {
          onSelectRoomRef.current(
            selectedRoomIdRef.current === roomId ? null : roomId
          );
        }
      }
    };

    renderer.domElement.addEventListener("pointerdown", handlePointerDown);
    renderer.domElement.addEventListener("pointerup", handlePointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      waterMeshRef.current.forEach((mesh) => {
        mesh.position.y = 0.02 + Math.sin(t * 1.8) * 0.012;
      });

      if (targetCamPosRef.current && targetLookAtRef.current) {
        camera.position.lerp(targetCamPosRef.current, 0.08);
        controls.target.lerp(targetLookAtRef.current, 0.08);
        if (camera.position.distanceTo(targetCamPosRef.current) < 0.08) {
          targetCamPosRef.current = null;
          targetLookAtRef.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("pointerup", handlePointerUp);
      controls.dispose();
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project, customModelUrl, webglSupported]);

  useEffect(() => {
    if (roofGroupRef.current) {
      roofGroupRef.current.visible = showRoof;
    }
  }, [showRoof]);

  useEffect(() => {
    solidMaterialsRef.current.forEach(({ mesh, solidMat, wireMat }) => {
      mesh.material = wireframeMode ? wireMat : solidMat;
    });
    edgeLinesRef.current.forEach((line) => {
      (line.material as THREE.LineBasicMaterial).opacity = wireframeMode
        ? 0.72
        : 0.2;
    });
  }, [wireframeMode]);

  useEffect(() => {
    const sun = sunLightRef.current;
    const hemi = hemiLightRef.current;
    if (!sun || !hemi) return;

    const normalized = sunProgress / 100;
    const angle = (normalized - 0.5) * Math.PI * 0.85;
    const cx = customModelUrl ? 0 : project.cadWidth / 2;
    const cz = customModelUrl ? 0 : project.cadDepth / 2;
    const radius = 28;
    const elevation = Math.max(7, Math.cos(angle) * 24);

    sun.position.set(
      cx + Math.sin(angle) * radius,
      elevation,
      cz + Math.cos(angle) * 14
    );

    const warmth = Math.abs(normalized - 0.5) * 2;
    sun.color.setRGB(1, 0.96 - warmth * 0.16, 0.9 - warmth * 0.3);
    sun.intensity = 2.3 - warmth * 0.45;
    hemi.intensity = 0.95 - warmth * 0.22;
  }, [sunProgress, project, customModelUrl]);

  useEffect(() => {
    if (customModelUrl) return;
    roomMeshesRef.current.forEach((mesh, id) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (!mat || !("emissive" in mat)) return;
      if (id === selectedRoomId) {
        mat.emissive = new THREE.Color(0x2db32d);
        mat.emissiveIntensity = 0.42;
      } else {
        mat.emissive = new THREE.Color(0x000000);
        mat.emissiveIntensity = 0;
      }
    });

    if (selectedRoomId && controlsRef.current) {
      const room = project.rooms.find((r) => r.id === selectedRoomId);
      if (room) {
        targetLookAtRef.current = new THREE.Vector3(
          room.x + room.w / 2,
          0.6,
          room.z + room.d / 2
        );
        if (cameraRef.current) {
          targetCamPosRef.current = cameraRef.current.position.clone();
        }
      }
    }
  }, [selectedRoomId, project, customModelUrl]);

  const applyPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    const { pos, look } = computePresetCamera(preset, project);
    targetCamPosRef.current = pos;
    targetLookAtRef.current = look;
  };

  return (
    <div className="flex flex-col h-full bg-[#0e1310] text-white rounded-2xl border border-white/10 overflow-hidden shadow-lg">
      {/* Top 3D Controls Bar */}
      <div className="px-4 py-3 border-b border-white/10 bg-[#141b17] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {(
            [
              { id: "iso", label: "Isometric" },
              { id: "top", label: "Top Plan" },
              { id: "front", label: "Elevation" },
              { id: "courtyard", label: "Courtyard" },
            ] as Array<{ id: CameraPreset; label: string }>
          ).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                cameraPreset === preset.id
                  ? "bg-[#2db32d] text-[#08120a] font-semibold"
                  : "bg-white/5 text-white/75 hover:bg-white/10 hover:text-white"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {!customModelUrl && (
            <button
              type="button"
              onClick={() => setShowRoof((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                showRoof
                  ? "bg-white/10 border-white/25 text-white"
                  : "bg-[#2db32d]/20 border-[#2db32d]/45 text-[#6ee77a]"
              }`}
            >
              {showRoof ? (
                <Eye className="w-3.5 h-3.5" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" />
              )}
              {showRoof ? "Roof On" : "Cutaway Open"}
            </button>
          )}

          <button
            type="button"
            onClick={() => setWireframeMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              wireframeMode
                ? "bg-[#2db32d]/20 border-[#2db32d]/45 text-[#6ee77a]"
                : "bg-white/5 border-white/15 text-white/80 hover:bg-white/10"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            CAD Wire
          </button>

          <button
            type="button"
            onClick={() => setAutoOrbit((v) => !v)}
            title="Toggle Auto-Orbit"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              autoOrbit
                ? "bg-[#2db32d]/20 border-[#2db32d]/45 text-[#6ee77a]"
                : "bg-white/5 border-white/15 text-white/75"
            }`}
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Orbit</span>
          </button>

          {customModelUrl && (
            <a
              href={
                customModelUrl.includes("?")
                  ? `${customModelUrl}&download=1`
                  : `${customModelUrl}?download=1`
              }
              download={customModelFileName || "model.glb"}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2db32d] text-[#08120a] hover:bg-[#249a24] transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              .GLB
            </a>
          )}
        </div>
      </div>

      {/* Three.js Viewport */}
      <div className="relative flex-1 min-h-[420px] w-full">
        {webglError ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center space-y-3 bg-[#111714]">
            <Box className="w-10 h-10 text-[#6ee77a]" />
            <p className="font-display font-semibold text-lg">{webglError}</p>
            <p className="text-xs text-white/60 max-w-sm">
              You can still inspect and download the 2D CAD floor plans and
              high-resolution architectural plates.
            </p>
          </div>
        ) : (
          <div ref={mountRef} className="w-full h-full min-h-[420px]" />
        )}

        {modelStatus === "loading" && (
          <div className="absolute inset-0 bg-[#0e1310]/80 flex flex-col items-center justify-center gap-3 z-10">
            <div className="w-8 h-8 rounded-full border-2 border-[#2db32d] border-t-transparent animate-spin" />
            <p className="text-xs font-mono-cad text-[#6ee77a] uppercase tracking-widest">
              Loading Custom 3D Model...
            </p>
          </div>
        )}

        {modelStatus === "error" && (
          <div className="absolute inset-0 bg-[#0e1310]/90 flex flex-col items-center justify-center p-6 text-center gap-2 z-10">
            <p className="text-sm font-semibold text-red-400">
              Could not load the uploaded 3D model file.
            </p>
            <p className="text-xs text-white/60">
              Ensure the uploaded asset is a valid binary .glb or .gltf file.
            </p>
          </div>
        )}

        <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/65 backdrop-blur-md border border-white/10 text-[11px] font-mono-cad text-[#6ee77a]">
          <Compass className="w-3.5 h-3.5" />
          <span>
            {customModelUrl
              ? "CUSTOM CLIENT 3D MODEL (.GLB)"
              : "THREE.JS WEBGL · CLICK ROOM TO INSPECT"}
          </span>
        </div>

        <div className="pointer-events-none absolute bottom-3 right-3 hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/65 backdrop-blur-md border border-white/10 text-[11px] text-white/70">
          <Maximize2 className="w-3.5 h-3.5 text-[#6ee77a]" />
          <span>Drag to orbit · Scroll to zoom · Right-drag to pan</span>
        </div>
      </div>

      {/* Sun Study Slider Bar */}
      <div className="px-4 py-3 border-t border-white/10 bg-[#141b17] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-[220px]">
          <Sun className="w-4 h-4 text-[#fbbf24] shrink-0" />
          <span className="text-xs font-mono-cad uppercase tracking-wider text-white/70 shrink-0">
            Solar Study
          </span>
          <input
            type="range"
            min={5}
            max={95}
            value={sunProgress}
            onChange={(e) => setSunProgress(Number(e.target.value))}
            aria-label="Sun position time of day"
            className="w-full accent-[#2db32d] cursor-pointer"
          />
          <span className="text-xs font-mono-cad text-[#6ee77a] w-16 text-right shrink-0">
            {sunProgress < 35
              ? "Morning"
              : sunProgress > 68
                ? "Sunset"
                : "Midday"}
          </span>
        </div>
      </div>
    </div>
  );
}
