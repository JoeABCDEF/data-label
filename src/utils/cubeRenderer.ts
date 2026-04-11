import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CubieColors, CubeState } from './cubeState';

const CUBIE_SIZE = 0.95;
const ANIMATION_DURATION = 120;

interface CUBIE_POSITION {
  x: number;
  y: number;
  z: number;
}

const CUBIE_POSITIONS: CUBIE_POSITION[] = [];
for (let x = -1; x <= 1; x++) {
  for (let y = -1; y <= 1; y++) {
    for (let z = -1; z <= 1; z++) {
      if (x === 0 && y === 0 && z === 0) continue;
      CUBIE_POSITIONS.push({ x, y, z });
    }
  }
}

export class CubeRenderer {
  private canvas: HTMLCanvasElement;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private controls!: OrbitControls;
  private cubies: THREE.Mesh[] = [];
  private raycaster!: THREE.Raycaster;
  private mouse!: THREE.Vector2;
  private isAnimating: boolean = false;
  private animationGroup: THREE.Group | null = null;
  private animationStart: number = 0;
  private animationAxis: 'x' | 'y' | 'z' = 'x';
  private animationTarget: number = 0;
  private animationCurrent: number = 0;
  private onAnimationComplete: (() => void) | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
  }

  public init(colors: CubeState): void {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1a1a2e);

    this.camera = new THREE.PerspectiveCamera(
      45,
      this.canvas.clientWidth / this.canvas.clientHeight,
      0.1,
      100
    );
    this.camera.position.set(6, 6, 6);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true
    });
    this.renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 10);
    this.scene.add(directionalLight);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;

    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    this.createCubies(colors);

    window.addEventListener('resize', this.onResize);
    this.animate();
  }

  private createCubies(colors: CubeState): void {
    this.cubies.forEach(cubie => this.scene.remove(cubie));
    this.cubies = [];

    const geometry = new THREE.BoxGeometry(CUBIE_SIZE, CUBIE_SIZE, CUBIE_SIZE);

    for (let i = 0; i < CUBIE_POSITIONS.length; i++) {
      const pos = CUBIE_POSITIONS[i];
      const cubieColors = colors[i];

      const materials = cubieColors.map(color => 
        new THREE.MeshLambertMaterial({ color })
      );

      const cubie = new THREE.Mesh(geometry, materials);
      cubie.position.set(pos.x, pos.y, pos.z);
      cubie.userData = { index: i };

      this.scene.add(cubie);
      this.cubies.push(cubie);
    }
  }

  private onResize = (): void => {
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private animate = (): void => {
    requestAnimationFrame(this.animate);

    this.controls.update();

    if (this.isAnimating && this.animationGroup) {
      const now = performance.now();
      const elapsed = now - this.animationStart;
      const progress = Math.min(elapsed / ANIMATION_DURATION, 1);

      const targetAngle = this.animationTarget * (Math.PI / 2);
      const currentAngle = this.animationCurrent + (targetAngle - this.animationCurrent) * progress;

      if (this.animationAxis === 'x') {
        this.animationGroup.rotation.x = currentAngle;
      } else if (this.animationAxis === 'y') {
        this.animationGroup.rotation.y = currentAngle;
      } else if (this.animationAxis === 'z') {
        this.animationGroup.rotation.z = currentAngle;
      }

      if (progress >= 1) {
        this.finishAnimation();
      }
    }

    this.renderer.render(this.scene, this.camera);
  };

  private finishAnimation(): void {
    if (!this.animationGroup) return;

    for (const child of this.animationGroup.children) {
      const mesh = child as THREE.Mesh;
      this.scene.attach(mesh);

      mesh.position.x = Math.round(mesh.position.x);
      mesh.position.y = Math.round(mesh.position.y);
      mesh.position.z = Math.round(mesh.position.z);

      const euler = new THREE.Euler().setFromQuaternion(mesh.quaternion);
      euler.x = Math.round(euler.x / (Math.PI / 2)) * (Math.PI / 2);
      euler.y = Math.round(euler.y / (Math.PI / 2)) * (Math.PI / 2);
      euler.z = Math.round(euler.z / (Math.PI / 2)) * (Math.PI / 2);
      mesh.rotation.set(euler.x, euler.y, euler.z);
    }

    this.scene.remove(this.animationGroup);
    this.animationGroup = null;
    this.isAnimating = false;
    this.animationCurrent = 0;

    if (this.onAnimationComplete) {
      this.onAnimationComplete();
      this.onAnimationComplete = null;
    }
  }

  public getClickedLayer(
    clientX: number,
    clientY: number
  ): { axis: 'x' | 'y' | 'z'; layer: -1 | 0 | 1; direction: 1 | -1 } | null {
    if (this.isAnimating) return null;

    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.cubies);

    if (intersects.length === 0) return null;

    const intersect = intersects[0];
    const normal = intersect.face?.normal;
    if (!normal) return null;

    const cubie = intersect.object as THREE.Mesh;
    const pos = cubie.position;

    let axis: 'x' | 'y' | 'z';
    let layer: -1 | 0 | 1;
    let direction: 1 | -1 = 1;

    const absX = Math.abs(normal.x);
    const absY = Math.abs(normal.y);
    const absZ = Math.abs(normal.z);

    if (absY > absX && absY > absZ) {
      axis = 'y';
      layer = Math.round(pos.y) as -1 | 0 | 1;
    } else if (absX > absY && absX > absZ) {
      axis = 'x';
      layer = Math.round(pos.x) as -1 | 0 | 1;
    } else {
      axis = 'z';
      layer = Math.round(pos.z) as -1 | 0 | 1;
    }

    return { axis, layer, direction };
  }

  public rotateFace(
    axis: 'x' | 'y' | 'z',
    layer: -1 | 0 | 1,
    direction: 1 | -1,
    onComplete?: () => void
  ): void {
    if (this.isAnimating) return;

    this.isAnimating = true;
    this.onAnimationComplete = onComplete || null;

    this.animationGroup = new THREE.Group();
    this.scene.add(this.animationGroup);

    for (const cubie of this.cubies) {
      const pos = cubie.position;
      let match = false;

      if (axis === 'x' && Math.round(pos.x) === layer) match = true;
      if (axis === 'y' && Math.round(pos.y) === layer) match = true;
      if (axis === 'z' && Math.round(pos.z) === layer) match = true;

      if (match) {
        this.animationGroup.attach(cubie);
      }
    }

    this.animationAxis = axis;
    this.animationTarget = direction;
    this.animationCurrent = 0;
    this.animationStart = performance.now();
  }

  public resetCube(colors: CubeState): void {
    if (this.isAnimating) return;
    this.createCubies(colors);
  }

  public dispose(): void {
    window.removeEventListener('resize', this.onResize);
    this.controls.dispose();
    this.renderer.dispose();
  }

  public updateMaterials(colors: CubeState): void {
    for (let i = 0; i < this.cubies.length; i++) {
      const cubie = this.cubies[i];
      const cubieColors = colors[i];

      for (let j = 0; j < 6; j++) {
        const material = cubie.material[j] as THREE.MeshLambertMaterial;
        material.color.set(cubieColors[j]);
      }
    }
  }
}
