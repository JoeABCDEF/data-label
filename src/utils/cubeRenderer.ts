import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CubieColors, CubeState, getCubieIndicesForLayer } from './cubeState';

export interface ClickInfo {
  axis: 'x' | 'y' | 'z';
  layer: -1 | 0 | 1;
}

interface CubieInfo {
  mesh: THREE.Mesh;
  originalPosition: THREE.Vector3;
}

export class CubeRenderer {
  private canvas: HTMLCanvasElement;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private renderer: THREE.WebGLRenderer | null = null;
  private controls: OrbitControls | null = null;
  private cubies: CubieInfo[] = [];
  private raycaster: THREE.Raycaster;
  private mouse: THREE.Vector2;
  
  private isAnimating = false;
  private animationStart = 0;
  private animationDuration = 120;
  private animationGroup: THREE.Group | null = null;
  private animationCubies: CubieInfo[] = [];
  private animationResolve: (() => void) | null = null;
  
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
  }
  
  init(): void {
    this.scene = new THREE.Scene();
    
    this.camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.set(6, 6, 6);
    this.camera.lookAt(0, 0, 0);
    
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 10);
    this.scene.add(directionalLight);
    
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    
    this.createCubies();
    
    window.addEventListener('resize', this.onResize);
    this.animate();
  }
  
  private createCubies(): void {
    if (!this.scene) return;
    
    this.cubies = [];
    
    const size = 0.94;
    const gap = 0.06;
    
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          if (x === 0 && y === 0 && z === 0) continue;
          
          const geometry = new THREE.BoxGeometry(size, size, size);
          
          const materials = [
            new THREE.MeshLambertMaterial({ color: 0x333333 }),
            new THREE.MeshLambertMaterial({ color: 0x333333 }),
            new THREE.MeshLambertMaterial({ color: 0x333333 }),
            new THREE.MeshLambertMaterial({ color: 0x333333 }),
            new THREE.MeshLambertMaterial({ color: 0x333333 }),
            new THREE.MeshLambertMaterial({ color: 0x333333 })
          ];
          
          const cubie = new THREE.Mesh(geometry, materials);
          const pos = new THREE.Vector3(
            x * (size + gap),
            y * (size + gap),
            z * (size + gap)
          );
          cubie.position.copy(pos);
          
          this.scene.add(cubie);
          this.cubies.push({
            mesh: cubie,
            originalPosition: pos.clone()
          });
        }
      }
    }
  }
  
  updateMaterials(state: CubeState): void {
    for (let i = 0; i < this.cubies.length; i++) {
      const cubieInfo = this.cubies[i];
      const colors = state[i];
      
      const materials = cubieInfo.mesh.material as THREE.MeshLambertMaterial[];
      for (let j = 0; j < 6; j++) {
        materials[j].color.set(colors[j]);
      }
    }
  }
  
  getClickedLayer(event: MouseEvent): ClickInfo | null {
    if (this.isAnimating || !this.camera) return null;
    
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const cubieMeshes = this.cubies.map(c => c.mesh);
    const intersects = this.raycaster.intersectObjects(cubieMeshes);
    
    if (intersects.length === 0) return null;
    
    const intersect = intersects[0];
    const faceNormal = intersect.face?.normal;
    if (!faceNormal) return null;
    
    const cubie = intersect.object as THREE.Mesh;
    
    const worldNormal = faceNormal.clone();
    cubie.localToWorld(worldNormal);
    worldNormal.sub(cubie.position).normalize();
    
    const epsilon = 0.5;
    let axis: 'x' | 'y' | 'z';
    let layer: -1 | 0 | 1;
    
    if (Math.abs(worldNormal.y) > epsilon) {
      axis = 'y';
      const pos = Math.round(cubie.position.y);
      layer = pos as -1 | 0 | 1;
    } else if (Math.abs(worldNormal.x) > epsilon) {
      axis = 'x';
      const pos = Math.round(cubie.position.x);
      layer = pos as -1 | 0 | 1;
    } else {
      axis = 'z';
      const pos = Math.round(cubie.position.z);
      layer = pos as -1 | 0 | 1;
    }
    
    return { axis, layer };
  }
  
  rotateFace(
    axis: 'x' | 'y' | 'z',
    layer: -1 | 0 | 1,
    direction: 1 | -1
  ): Promise<void> {
    return new Promise((resolve) => {
      if (this.isAnimating || !this.scene) {
        resolve();
        return;
      }
      
      this.isAnimating = true;
      this.animationResolve = resolve;
      
      this.animationGroup = new THREE.Group();
      this.animationCubies = [];
      
      const indices = getCubieIndicesForLayer(axis, layer);
      
      for (const idx of indices) {
        const cubieInfo = this.cubies[idx];
        this.animationGroup.add(cubieInfo.mesh);
        this.animationCubies.push(cubieInfo);
      }
      
      this.scene.add(this.animationGroup);
      
      this.animationStart = performance.now();
      this.animateRotation(axis, direction);
    });
  }
  
  private animateRotation(axis: 'x' | 'y' | 'z', direction: 1 | -1): void {
    const targetAngle = (Math.PI / 2) * direction;
    
    const animateFrame = () => {
      if (!this.isAnimating || !this.animationGroup) return;
      
      const now = performance.now();
      const elapsed = now - this.animationStart;
      const progress = Math.min(elapsed / this.animationDuration, 1);
      
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const currentAngle = targetAngle * easeProgress;
      
      this.animationGroup.rotation.set(0, 0, 0);
      
      if (axis === 'x') this.animationGroup.rotation.x = currentAngle;
      if (axis === 'y') this.animationGroup.rotation.y = currentAngle;
      if (axis === 'z') this.animationGroup.rotation.z = currentAngle;
      
      if (progress >= 1) {
        this.finalizeAnimation();
      } else {
        requestAnimationFrame(animateFrame);
      }
    };
    
    requestAnimationFrame(animateFrame);
  }
  
  private finalizeAnimation(): void {
    if (!this.animationGroup || !this.scene) return;
    
    for (const cubieInfo of this.animationCubies) {
      this.animationGroup.remove(cubieInfo.mesh);
      this.scene.add(cubieInfo.mesh);
      
      cubieInfo.mesh.position.copy(cubieInfo.originalPosition);
      cubieInfo.mesh.rotation.set(0, 0, 0);
      cubieInfo.mesh.updateMatrix();
    }
    
    this.scene.remove(this.animationGroup);
    this.animationGroup = null;
    this.animationCubies = [];
    this.isAnimating = false;
    
    if (this.animationResolve) {
      this.animationResolve();
      this.animationResolve = null;
    }
  }
  
  resetCube(): void {
    if (!this.scene) return;
    
    for (const cubieInfo of this.cubies) {
      this.scene.remove(cubieInfo.mesh);
    }
    this.cubies = [];
    
    this.createCubies();
  }
  
  private onResize = (): void => {
    if (!this.camera || !this.renderer) return;
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  };
  
  private animate = (): void => {
    requestAnimationFrame(this.animate);
    
    if (this.controls) {
      this.controls.update();
    }
    
    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  };
  
  dispose(): void {
    window.removeEventListener('resize', this.onResize);
    
    if (this.controls) {
      this.controls.dispose();
    }
    
    if (this.renderer) {
      this.renderer.dispose();
    }
  }
}
