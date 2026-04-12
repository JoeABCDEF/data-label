import * as THREE from 'three';

const CELL_SIZE = 2;
const WALL_HEIGHT = 2;
const PLAYER_RADIUS = 0.3;
const MOVE_SPEED = 4;
const ROTATION_SPEED = 0.002;

export class SceneManager {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private animationId: number | null = null;
  
  private maze: number[][] = [];
  private playerPosition: THREE.Vector3 = new THREE.Vector3();
  private playerRotation: number = 0;
  
  private keys: { [key: string]: boolean } = {};
  private isPointerLocked: boolean = false;
  
  private entrance: [number, number] = [0, 0];
  private exit: [number, number] = [0, 0];
  
  private onReachExit: (() => void) | null = null;
  private onPositionChange: ((row: number, col: number, rotation: number) => void) | null = null;
  
  private autoPath: [number, number][] = [];
  private autoPathIndex: number = 0;
  private isAutoMoving: boolean = false;
  
  private wallMeshes: THREE.Mesh[] = [];
  private floorMeshes: THREE.Mesh[] = [];
  private lights: THREE.PointLight[] = [];
  
  private lastNotifiedRow: number = -1;
  private lastNotifiedCol: number = -1;
  private lastNotifiedRotation: number = -100;
  
  constructor(canvas: HTMLCanvasElement) {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    
    this.renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    
    this.setupEventListeners(canvas);
    this.startAnimationLoop();
  }
  
  private setupEventListeners(canvas: HTMLCanvasElement): void {
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
    });
    
    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });
    
    canvas.addEventListener('click', () => {
      canvas.requestPointerLock();
    });
    
    document.addEventListener('pointerlockchange', () => {
      this.isPointerLocked = document.pointerLockElement === canvas;
    });
    
    document.addEventListener('mousemove', (e) => {
      if (this.isPointerLocked && !this.isAutoMoving) {
        this.playerRotation -= e.movementX * ROTATION_SPEED;
      }
    });
    
    window.addEventListener('resize', () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height);
    });
  }
  
  private startAnimationLoop(): void {
    const animate = () => {
      this.animationId = requestAnimationFrame(animate);
      this.update();
      this.renderer.render(this.scene, this.camera);
    };
    animate();
  }
  
  private update(): void {
    if (this.maze.length === 0) return;
    
    if (this.isAutoMoving && this.autoPath.length > 0) {
      this.updateAutoMovement();
    } else {
      this.updateManualMovement();
    }
    
    this.updateCamera();
    this.checkExit();
    this.notifyPositionChange();
  }
  
  private updateAutoMovement(): void {
    if (this.autoPathIndex >= this.autoPath.length) {
      this.isAutoMoving = false;
      return;
    }
    
    const target: [number, number] = this.autoPath[this.autoPathIndex];
    const targetX = target[1] * CELL_SIZE + CELL_SIZE / 2;
    const targetZ = target[0] * CELL_SIZE + CELL_SIZE / 2;
    
    const dx = targetX - this.playerPosition.x;
    const dz = targetZ - this.playerPosition.z;
    const distance = Math.sqrt(dx * dx + dz * dz);
    
    if (distance < 0.1) {
      this.autoPathIndex++;
      return;
    }
    
    const direction = Math.atan2(dx, dz);
    let angleDiff = direction - this.playerRotation;
    
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
    
    if (Math.abs(angleDiff) > 0.05) {
      this.playerRotation += Math.sign(angleDiff) * Math.min(Math.abs(angleDiff), 0.08);
      return;
    }
    
    const moveDistance = MOVE_SPEED * 0.016;
    const newX = this.playerPosition.x + (dx / distance) * moveDistance;
    const newZ = this.playerPosition.z + (dz / distance) * moveDistance;
    
    if (!this.checkCollision(newX, newZ)) {
      this.playerPosition.x = newX;
      this.playerPosition.z = newZ;
    }
  }
  
  private updateManualMovement(): void {
    const moveX = (this.keys['KeyD'] ? 1 : 0) - (this.keys['KeyA'] ? 1 : 0);
    const moveZ = (this.keys['KeyW'] ? 1 : 0) - (this.keys['KeyS'] ? 1 : 0);
    
    if (moveX !== 0 || moveZ !== 0) {
      const angle = this.playerRotation + (moveX !== 0 ? Math.PI / 2 * Math.sign(moveX) : 0);
      const forwardAngle = (moveZ !== 0 ? Math.sign(moveZ) : 1);
      
      let actualAngle = angle;
      if (moveX === 0 && moveZ !== 0) {
        actualAngle = this.playerRotation + (moveZ < 0 ? Math.PI : 0);
      } else if (moveX !== 0 && moveZ !== 0) {
        const diagonalAngle = moveZ > 0 ? Math.PI / 4 : Math.PI - Math.PI / 4;
        actualAngle = this.playerRotation + (moveX > 0 ? diagonalAngle : -diagonalAngle);
      }
      
      const moveDistance = MOVE_SPEED * 0.016;
      const dirX = Math.sin(actualAngle + Math.PI);
      const dirZ = Math.cos(actualAngle + Math.PI);
      
      const newX = this.playerPosition.x + dirX * moveDistance;
      const newZ = this.playerPosition.z + dirZ * moveDistance;
      
      if (!this.checkCollision(newX, this.playerPosition.z)) {
        this.playerPosition.x = newX;
      }
      if (!this.checkCollision(this.playerPosition.x, newZ)) {
        this.playerPosition.z = newZ;
      }
    }
  }
  
  private checkCollision(x: number, z: number): boolean {
    const checkPoints = [
      [x - PLAYER_RADIUS, z - PLAYER_RADIUS],
      [x + PLAYER_RADIUS, z - PLAYER_RADIUS],
      [x - PLAYER_RADIUS, z + PLAYER_RADIUS],
      [x + PLAYER_RADIUS, z + PLAYER_RADIUS]
    ];
    
    for (const [px, pz] of checkPoints) {
      const col = Math.floor(px / CELL_SIZE);
      const row = Math.floor(pz / CELL_SIZE);
      
      if (row < 0 || row >= this.maze.length || col < 0 || col >= this.maze[0].length) {
        return true;
      }
      
      if (this.maze[row][col] === 1) {
        return true;
      }
    }
    
    return false;
  }
  
  private updateCamera(): void {
    this.camera.position.set(
      this.playerPosition.x,
      WALL_HEIGHT * 0.5,
      this.playerPosition.z
    );
    
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.playerRotation;
    this.camera.rotation.x = 0;
  }
  
  private checkExit(): void {
    const row = Math.floor(this.playerPosition.z / CELL_SIZE);
    const col = Math.floor(this.playerPosition.x / CELL_SIZE);
    
    if (row === this.exit[0] && col === this.exit[1]) {
      if (this.onReachExit) {
        this.onReachExit();
        this.onReachExit = null;
      }
    }
  }
  
  private notifyPositionChange(): void {
    if (!this.onPositionChange) return;
    
    const row = Math.floor(this.playerPosition.z / CELL_SIZE);
    const col = Math.floor(this.playerPosition.x / CELL_SIZE);
    
    const rotationDiff = Math.abs(this.playerRotation - this.lastNotifiedRotation);
    const hasRotationChanged = rotationDiff > 0.01 && rotationDiff < (Math.PI * 2 - 0.01);
    
    if (row !== this.lastNotifiedRow || col !== this.lastNotifiedCol || hasRotationChanged) {
      this.lastNotifiedRow = row;
      this.lastNotifiedCol = col;
      this.lastNotifiedRotation = this.playerRotation;
      this.onPositionChange(row, col, this.playerRotation);
    }
  }
  
  private clearScene(): void {
    for (const mesh of this.wallMeshes) {
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach(m => m.dispose());
      } else {
        mesh.material.dispose();
      }
    }
    
    for (const mesh of this.floorMeshes) {
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach(m => m.dispose());
      } else {
        mesh.material.dispose();
      }
    }
    
    for (const light of this.lights) {
      this.scene.remove(light);
    }
    
    this.wallMeshes = [];
    this.floorMeshes = [];
    this.lights = [];
  }
  
  setMaze(maze: number[][]): void {
    this.clearScene();
    this.maze = maze;
    
    const rows = maze.length;
    const cols = maze[0].length;
    
    this.entrance = [0, 1];
    this.exit = [rows - 1, cols - 2];
    
    const wallMaterial = new THREE.MeshStandardMaterial({ color: 0x8b4513 });
    const floorMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const ceilingMaterial = new THREE.MeshStandardMaterial({ color: 0x222222 });
    const entranceMaterial = new THREE.MeshStandardMaterial({ color: 0x00ff00 });
    const exitMaterial = new THREE.MeshStandardMaterial({ color: 0xff0000 });
    
    const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
    this.scene.add(ambientLight);
    
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = col * CELL_SIZE + CELL_SIZE / 2;
        const z = row * CELL_SIZE + CELL_SIZE / 2;
        
        if (maze[row][col] === 1) {
          const wallGeometry = new THREE.BoxGeometry(CELL_SIZE, WALL_HEIGHT, CELL_SIZE);
          const wallMesh = new THREE.Mesh(wallGeometry, wallMaterial);
          wallMesh.position.set(x, WALL_HEIGHT / 2, z);
          wallMesh.castShadow = true;
          wallMesh.receiveShadow = true;
          this.scene.add(wallMesh);
          this.wallMeshes.push(wallMesh);
        } else {
          let currentFloorMaterial = floorMaterial;
          if (row === this.entrance[0] && col === this.entrance[1]) {
            currentFloorMaterial = entranceMaterial;
          } else if (row === this.exit[0] && col === this.exit[1]) {
            currentFloorMaterial = exitMaterial;
          }
          
          const floorGeometry = new THREE.BoxGeometry(CELL_SIZE, 0.1, CELL_SIZE);
          const floorMesh = new THREE.Mesh(floorGeometry, currentFloorMaterial);
          floorMesh.position.set(x, 0.05, z);
          floorMesh.receiveShadow = true;
          this.scene.add(floorMesh);
          this.floorMeshes.push(floorMesh);
          
          const ceilingGeometry = new THREE.BoxGeometry(CELL_SIZE, 0.1, CELL_SIZE);
          const ceilingMesh = new THREE.Mesh(ceilingGeometry, ceilingMaterial);
          ceilingMesh.position.set(x, WALL_HEIGHT - 0.05, z);
          this.scene.add(ceilingMesh);
          this.floorMeshes.push(ceilingMesh);
          
          const pointLight = new THREE.PointLight(0xffffff, 0.5, CELL_SIZE * 4);
          pointLight.position.set(x, WALL_HEIGHT * 0.7, z);
          pointLight.decay = 2;
          this.scene.add(pointLight);
          this.lights.push(pointLight);
        }
      }
    }
    
    this.resetPlayer();
  }
  
  resetPlayer(): void {
    this.playerPosition = new THREE.Vector3(
      this.entrance[1] * CELL_SIZE + CELL_SIZE / 2,
      WALL_HEIGHT * 0.5,
      this.entrance[0] * CELL_SIZE + CELL_SIZE / 2
    );
    this.playerRotation = Math.PI;
    this.isAutoMoving = false;
    this.autoPath = [];
    this.autoPathIndex = 0;
  }
  
  setOnReachExit(callback: () => void): void {
    this.onReachExit = callback;
  }
  
  setOnPositionChange(callback: (row: number, col: number, rotation: number) => void): void {
    this.onPositionChange = callback;
  }
  
  startAutoPath(path: [number, number][]): void {
    this.autoPath = path;
    this.autoPathIndex = 0;
    this.isAutoMoving = true;
  }
  
  stopAutoPath(): void {
    this.isAutoMoving = false;
    this.autoPath = [];
    this.autoPathIndex = 0;
  }
  
  getPlayerPosition(): { row: number; col: number } {
    const row = Math.floor(this.playerPosition.z / CELL_SIZE);
    const col = Math.floor(this.playerPosition.x / CELL_SIZE);
    return { row, col };
  }
  
  getExitPosition(): { row: number; col: number } {
    return { row: this.exit[0], col: this.exit[1] };
  }
  
  dispose(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
    }
    this.clearScene();
    this.renderer.dispose();
  }
}
