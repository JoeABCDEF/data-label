import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { CubeState, CubieColors } from './cubeState';
import { CUBIE_POSITIONS } from './cubeState';

const CUBIE_SIZE = 0.95;
const ANIMATION_DURATION = 300;
const ROTATION_ANGLE = Math.PI / 2;

type CubieMesh = THREE.Mesh<THREE.BoxGeometry, THREE.MeshLambertMaterial[]>;

type LayerCubieInfo = {
  cubie: CubieMesh;
  originalPosition: THREE.Vector3;
  originalQuaternion: THREE.Quaternion;
};

export type ClickedLayerInfo = {
  axis: 'x' | 'y' | 'z';
  layer: -1 | 0 | 1;
};

export class CubeRenderer {
  private canvas: HTMLCanvasElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private controls: OrbitControls;
  private cubies: CubieMesh[] = [];
  private raycaster: THREE.Raycaster;
  private mouse: THREE.Vector2;
  private isAnimatingFlag = false;
  private animationFrameId: number | null = null;
  private onAnimationComplete: (() => void) | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1a1a2e);

    const { width, height } = canvas.getBoundingClientRect();
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    this.camera.position.set(6, 6, 8);

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(window.devicePixelRatio);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.target.set(0, 0, 0);
    this.controls.enablePan = false;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 7);
    this.scene.add(directionalLight);

    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
  }

  private createCubieMaterials(colors: CubieColors): THREE.MeshLambertMaterial[] {
    return [
      new THREE.MeshLambertMaterial({ color: colors.right }),
      new THREE.MeshLambertMaterial({ color: colors.left }),
      new THREE.MeshLambertMaterial({ color: colors.top }),
      new THREE.MeshLambertMaterial({ color: colors.bottom }),
      new THREE.MeshLambertMaterial({ color: colors.front }),
      new THREE.MeshLambertMaterial({ color: colors.back }),
    ];
  }

  init(state: CubeState): void {
    this.cubies.forEach((cubie) => {
      cubie.material.forEach((mat) => mat.dispose());
    });
    this.cubies = [];

    for (let i = 0; i < CUBIE_POSITIONS.length; i++) {
      const [x, y, z] = CUBIE_POSITIONS[i];
      const geometry = new THREE.BoxGeometry(CUBIE_SIZE, CUBIE_SIZE, CUBIE_SIZE);
      const materials = this.createCubieMaterials(state[i]);
      const cubie = new THREE.Mesh(geometry, materials) as CubieMesh;
      cubie.position.set(x, y, z);
      cubie.userData.originalIndex = i;
      cubie.userData.positionKey = `${x},${y},${z}`;
      this.cubies.push(cubie);
      this.scene.add(cubie);
    }

    this.animate();
  }

  private animate(): void {
    this.animationFrameId = requestAnimationFrame(() => this.animate());
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  getClickedLayer(clientX: number, clientY: number): ClickedLayerInfo | null {
    if (this.isAnimatingFlag) return null;

    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.cubies, false);

    if (intersects.length === 0) return null;

    const intersect = intersects[0];
    const mesh = intersect.object as CubieMesh;
    const face = intersect.face;

    if (!face) return null;

    const normal = face.normal.clone();
    normal.transformDirection(mesh.matrixWorld);

    const nx = Math.round(normal.x);
    const ny = Math.round(normal.y);
    const nz = Math.round(normal.z);

    let axis: 'x' | 'y' | 'z';
    let layer: -1 | 0 | 1;

    const meshX = Math.round(mesh.position.x);
    const meshY = Math.round(mesh.position.y);
    const meshZ = Math.round(mesh.position.z);

    if (nx !== 0) {
      axis = 'x';
      layer = meshX as -1 | 0 | 1;
    } else if (ny !== 0) {
      axis = 'y';
      layer = meshY as -1 | 0 | 1;
    } else if (nz !== 0) {
      axis = 'z';
      layer = meshZ as -1 | 0 | 1;
    } else {
      return null;
    }

    return { axis, layer };
  }

  rotateFace(
    axis: 'x' | 'y' | 'z',
    layer: -1 | 0 | 1,
    direction: 1 | -1 = 1
  ): Promise<void> {
    if (this.isAnimatingFlag) {
      return Promise.reject(new Error('Animation in progress'));
    }

    this.isAnimatingFlag = true;

    const layerCubiesInfo = this.getLayerCubiesInfo(axis, layer);
    const targetAngle = direction * ROTATION_ANGLE;
    const startTime = performance.now();

    const tempMatrix = new THREE.Matrix4();
    const tempQuaternion = new THREE.Quaternion();
    const tempEuler = new THREE.Euler();
    const tempVector = new THREE.Vector3();

    return new Promise((resolve) => {
      const animateRotation = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / ANIMATION_DURATION, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const currentAngle = eased * targetAngle;

        tempEuler.set(0, 0, 0, 'XYZ');
        if (axis === 'x') tempEuler.x = currentAngle;
        else if (axis === 'y') tempEuler.y = currentAngle;
        else tempEuler.z = currentAngle;

        tempQuaternion.setFromEuler(tempEuler);
        tempMatrix.makeRotationFromEuler(tempEuler);

        layerCubiesInfo.forEach((info) => {
          tempVector.copy(info.originalPosition);
          tempVector.applyMatrix4(tempMatrix);
          info.cubie.position.copy(tempVector);

          const rotatedQuat = info.originalQuaternion.clone().premultiply(tempQuaternion);
          info.cubie.quaternion.copy(rotatedQuat);

          info.cubie.updateMatrix();
        });

        if (progress < 1) {
          requestAnimationFrame(animateRotation);
        } else {
          layerCubiesInfo.forEach((info) => {
            this.snapCubieToGrid(info.cubie);
          });

          this.isAnimatingFlag = false;

          if (this.onAnimationComplete) {
            this.onAnimationComplete();
          }

          resolve();
        }
      };

      requestAnimationFrame(animateRotation);
    });
  }

  private getLayerCubiesInfo(axis: 'x' | 'y' | 'z', layer: number): LayerCubieInfo[] {
    const result: LayerCubieInfo[] = [];
    
    for (const cubie of this.cubies) {
      const pos = Math.round(
        axis === 'x' ? cubie.position.x : axis === 'y' ? cubie.position.y : cubie.position.z
      );
      if (pos === layer) {
        result.push({
          cubie,
          originalPosition: cubie.position.clone(),
          originalQuaternion: cubie.quaternion.clone(),
        });
      }
    }
    
    return result;
  }

  private snapCubieToGrid(cubie: CubieMesh): void {
    cubie.position.x = Math.round(cubie.position.x);
    cubie.position.y = Math.round(cubie.position.y);
    cubie.position.z = Math.round(cubie.position.z);

    const euler = new THREE.Euler().setFromQuaternion(cubie.quaternion, 'XYZ');
    euler.x = Math.round(euler.x / (Math.PI / 2)) * (Math.PI / 2);
    euler.y = Math.round(euler.y / (Math.PI / 2)) * (Math.PI / 2);
    euler.z = Math.round(euler.z / (Math.PI / 2)) * (Math.PI / 2);
    cubie.quaternion.setFromEuler(euler);

    cubie.updateMatrix();
  }

  resetCube(state: CubeState): void {
    if (this.isAnimatingFlag) return;

    for (let i = 0; i < this.cubies.length; i++) {
      const cubie = this.cubies[i];
      const [x, y, z] = CUBIE_POSITIONS[i];
      
      cubie.position.set(x, y, z);
      cubie.rotation.set(0, 0, 0);
      cubie.quaternion.identity();
      cubie.userData.positionKey = `${x},${y},${z}`;

      cubie.material.forEach((mat, idx) => {
        mat.dispose();
        const colors = state[i];
        const colorValues = [
          colors.right, colors.left, colors.top, 
          colors.bottom, colors.front, colors.back
        ];
        cubie.material[idx] = new THREE.MeshLambertMaterial({ color: colorValues[idx] });
      });
    }
  }

  setAnimationCompleteCallback(callback: () => void): void {
    this.onAnimationComplete = callback;
  }

  dispose(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    this.controls.dispose();
    
    this.cubies.forEach((cubie) => {
      cubie.geometry.dispose();
      cubie.material.forEach((mat) => mat.dispose());
    });
    
    this.renderer.dispose();
  }
}
