import * as THREE from 'three';

export class SceneManager {
  private canvas: HTMLCanvasElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private maze: number[][] = [];
  private cellSize = 2;
  private playerPos = { x: 0, z: 0 };
  private playerRotation = 0;
  private exploredCells: Set<string> = new Set();
  private path: [number, number][] = [];
  private isAutoPath = false;
  private autoPathIndex = 0;
  private keys: Set<string> = new Set();
  private isPointerLocked = false;
  private onReachEnd: (() => void) | null = null;
  private mazeGroup: THREE.Group = new THREE.Group();
  private floorGroup: THREE.Group = new THREE.Group();
  private ceilingGroup: THREE.Group = new THREE.Group();
  private lightsGroup: THREE.Group = new THREE.Group();
  private moveSpeed = 0.08;
  private rotationSpeed = 0.002;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1a1a2e);

    this.camera = new THREE.PerspectiveCamera(
      75,
      canvas.clientWidth / canvas.clientHeight,
      0.1,
      1000
    );
    this.camera.position.y = 1.6;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.shadowMap.enabled = true;

    const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
    this.scene.add(ambientLight);

    this.scene.add(this.mazeGroup);
    this.scene.add(this.floorGroup);
    this.scene.add(this.ceilingGroup);
    this.scene.add(this.lightsGroup);

    this.setupEventListeners();
    this.animate();
  }

  private setupEventListeners() {
    this.canvas.addEventListener('click', () => {
      this.canvas.requestPointerLock();
    });

    document.addEventListener('pointerlockchange', () => {
      this.isPointerLocked = document.pointerLockElement === this.canvas;
    });

    document.addEventListener('mousemove', (e) => {
      if (this.isPointerLocked) {
        this.playerRotation -= e.movementX * this.rotationSpeed;
      }
    });

    document.addEventListener('keydown', (e) => {
      this.keys.add(e.key.toLowerCase());
    });

    document.addEventListener('keyup', (e) => {
      this.keys.delete(e.key.toLowerCase());
    });

    window.addEventListener('resize', () => {
      const width = this.canvas.clientWidth;
      const height = this.canvas.clientHeight;
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height);
    });
  }

  private clearScene() {
    while (this.mazeGroup.children.length > 0) {
      const child = this.mazeGroup.children[0];
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) {
          child.material.forEach(m => m.dispose());
        } else {
          child.material.dispose();
        }
      }
      this.mazeGroup.remove(child);
    }
    while (this.floorGroup.children.length > 0) {
      const child = this.floorGroup.children[0];
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) {
          child.material.forEach(m => m.dispose());
        } else {
          child.material.dispose();
        }
      }
      this.floorGroup.remove(child);
    }
    while (this.ceilingGroup.children.length > 0) {
      const child = this.ceilingGroup.children[0];
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) {
          child.material.forEach(m => m.dispose());
        } else {
          child.material.dispose();
        }
      }
      this.ceilingGroup.remove(child);
    }
    while (this.lightsGroup.children.length > 0) {
      this.lightsGroup.remove(this.lightsGroup.children[0]);
    }
  }

  public loadMaze(maze: number[][]) {
    this.maze = maze;
    this.exploredCells.clear();
    this.clearScene();

    const rows = maze.length;
    const cols = maze[0].length;

    const wallMaterial = new THREE.MeshStandardMaterial({ color: 0x4a5568 });
    const floorMaterial = new THREE.MeshStandardMaterial({ color: 0x2d3748 });
    const ceilingMaterial = new THREE.MeshStandardMaterial({ color: 0x1a202c });
    const startMaterial = new THREE.MeshStandardMaterial({ color: 0x48bb78 });
    const endMaterial = new THREE.MeshStandardMaterial({ color: 0xf56565 });

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * this.cellSize;
        const z = r * this.cellSize;

        if (maze[r][c] === 1) {
          const wallGeo = new THREE.BoxGeometry(this.cellSize, 3, this.cellSize);
          const wall = new THREE.Mesh(wallGeo, wallMaterial);
          wall.position.set(x, 1.5, z);
          wall.castShadow = true;
          wall.receiveShadow = true;
          this.mazeGroup.add(wall);
        } else {
          let mat = floorMaterial;
          if (r === 1 && c === 1) {
            mat = startMaterial;
          } else if (r === rows - 2 && c === cols - 2) {
            mat = endMaterial;
          }

          const floorGeo = new THREE.BoxGeometry(this.cellSize, 0.1, this.cellSize);
          const floor = new THREE.Mesh(floorGeo, mat);
          floor.position.set(x, 0.05, z);
          floor.receiveShadow = true;
          this.floorGroup.add(floor);

          const ceilingGeo = new THREE.BoxGeometry(this.cellSize, 0.1, this.cellSize);
          const ceiling = new THREE.Mesh(ceilingGeo, ceilingMaterial);
          ceiling.position.set(x, 3, z);
          this.ceilingGroup.add(ceiling);

          const light = new THREE.PointLight(0xffffff, 0.5, 10);
          light.position.set(x, 2, z);
          this.lightsGroup.add(light);
        }
      }
    }

    this.setPlayerPosition(1, 1);
  }

  private checkCollision(x: number, z: number): boolean {
    const margin = 0.3;
    const testPoints = [
      { x: x - margin, z: z - margin },
      { x: x + margin, z: z - margin },
      { x: x - margin, z: z + margin },
      { x: x + margin, z: z + margin },
    ];

    for (const point of testPoints) {
      const c = Math.round(point.x / this.cellSize);
      const r = Math.round(point.z / this.cellSize);

      if (r < 0 || r >= this.maze.length || c < 0 || c >= this.maze[0].length) {
        return true;
      }

      if (this.maze[r][c] === 1) {
        return true;
      }
    }

    return false;
  }

  private updateExploredCells() {
    const viewRange = 3;
    const playerCellX = Math.round(this.playerPos.x / this.cellSize);
    const playerCellZ = Math.round(this.playerPos.z / this.cellSize);

    for (let dr = -viewRange; dr <= viewRange; dr++) {
      for (let dc = -viewRange; dc <= viewRange; dc++) {
        const r = playerCellZ + dr;
        const c = playerCellX + dc;
        if (r >= 0 && r < this.maze.length && c >= 0 && c < this.maze[0].length) {
          this.exploredCells.add(`${r},${c}`);
        }
      }
    }
  }

  private updatePlayer() {
    if (!this.maze || this.maze.length === 0 || !this.maze[0]) {
      return;
    }

    if (this.isAutoPath && this.path.length > 0 && this.autoPathIndex < this.path.length) {
      const [targetR, targetC] = this.path[this.autoPathIndex];
      const targetX = targetC * this.cellSize;
      const targetZ = targetR * this.cellSize;

      const dx = targetX - this.playerPos.x;
      const dz = targetZ - this.playerPos.z;
      const dist = Math.sqrt(dx * dx + dz * dz);

      if (dist < 0.2) {
        this.autoPathIndex++;
      } else {
        const moveX = (dx / dist) * this.moveSpeed;
        const moveZ = (dz / dist) * this.moveSpeed;

        const newX = this.playerPos.x + moveX;
        const newZ = this.playerPos.z + moveZ;

        if (!this.checkCollision(newX, this.playerPos.z)) {
          this.playerPos.x = newX;
        }
        if (!this.checkCollision(this.playerPos.x, newZ)) {
          this.playerPos.z = newZ;
        }

        this.playerRotation = Math.atan2(dx, dz);
      }
    } else {
      let dx = 0;
      let dz = 0;

      if (this.keys.has('w')) {
        dz -= 1;
      }
      if (this.keys.has('s')) {
        dz += 1;
      }
      if (this.keys.has('a')) {
        dx -= 1;
      }
      if (this.keys.has('d')) {
        dx += 1;
      }

      if (dx !== 0 || dz !== 0) {
        const len = Math.sqrt(dx * dx + dz * dz);
        dx /= len;
        dz /= len;

        const cos = Math.cos(this.playerRotation);
        const sin = Math.sin(this.playerRotation);

        const moveX = (dx * sin + dz * cos) * this.moveSpeed;
        const moveZ = (-dx * cos + dz * sin) * this.moveSpeed;

        const newX = this.playerPos.x + moveX;
        const newZ = this.playerPos.z + moveZ;

        if (!this.checkCollision(newX, this.playerPos.z)) {
          this.playerPos.x = newX;
        }
        if (!this.checkCollision(this.playerPos.x, newZ)) {
          this.playerPos.z = newZ;
        }
      }
    }

    this.camera.position.x = this.playerPos.x;
    this.camera.position.z = this.playerPos.z;
    this.camera.rotation.y = this.playerRotation;

    this.updateExploredCells();

    const rows = this.maze.length;
    const cols = this.maze[0].length;
    const playerCellR = Math.round(this.playerPos.z / this.cellSize);
    const playerCellC = Math.round(this.playerPos.x / this.cellSize);

    if (playerCellR === rows - 2 && playerCellC === cols - 2) {
      if (this.onReachEnd) {
        this.onReachEnd();
      }
    }
  }

  private animate() {
    requestAnimationFrame(() => this.animate());
    this.updatePlayer();
    this.renderer.render(this.scene, this.camera);
  }

  public setPlayerPosition(r: number, c: number) {
    this.playerPos.x = c * this.cellSize;
    this.playerPos.z = r * this.cellSize;
    this.playerRotation = 0;
    this.autoPathIndex = 0;
    this.updateExploredCells();
  }

  public setAutoPath(path: [number, number][]) {
    this.path = path;
    this.autoPathIndex = 0;
  }

  public setIsAutoPath(isAuto: boolean) {
    this.isAutoPath = isAuto;
    if (isAuto) {
      this.autoPathIndex = 0;
    }
  }

  public getPlayerPosition(): { x: number; z: number; rotation: number } {
    return { ...this.playerPos, rotation: this.playerRotation };
  }

  public getPlayerCell(): { r: number; c: number } {
    return {
      r: Math.round(this.playerPos.z / this.cellSize),
      c: Math.round(this.playerPos.x / this.cellSize),
    };
  }

  public getExploredCells(): Set<string> {
    return new Set(this.exploredCells);
  }

  public setOnReachEnd(callback: () => void) {
    this.onReachEnd = callback;
  }

  public getCellSize(): number {
    return this.cellSize;
  }
}
