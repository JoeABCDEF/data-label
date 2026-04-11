import * as THREE from 'three';

const CELL_SIZE = 2;
const WALL_HEIGHT = 3;
const PLAYER_HEIGHT = 1.5;
const MOVE_SPEED = 5;
const MOUSE_SENSITIVITY = 0.002;
const COLLISION_RADIUS = 0.3;

export class SceneManager {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private clock: THREE.Clock;
  private keys: Record<string, boolean> = {};
  private yaw = 0;
  private pitch = 0;
  private maze: number[][] = [];
  private mazeRows = 0;
  private mazeCols = 0;
  private onWinCallback: (() => void) | null = null;
  private entrance: [number, number] = [1, 1];
  private exit: [number, number] = [1, 1];
  private autoPath: [number, number][] | null = null;
  private autoPathIndex = 0;
  private autoPathEnabled = false;
  private animationId: number | null = null;
  private isPointerLocked = false;
  private canvas: HTMLCanvasElement;
  private onPositionChange: ((pos: [number, number]) => void) | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x111122);
    this.scene.fog = new THREE.Fog(0x111122, 1, 20);

    this.camera = new THREE.PerspectiveCamera(75, 1, 0.1, 100);
    this.camera.rotation.order = 'YXZ';

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.shadowMap.enabled = true;

    this.clock = new THREE.Clock();

    this.setupEventListeners();
    this.startRenderLoop();
  }

  private setupEventListeners(): void {
    document.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
    });
    document.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    this.canvas.addEventListener('click', () => {
      this.canvas.requestPointerLock();
    });

    document.addEventListener('pointerlockchange', () => {
      this.isPointerLocked = document.pointerLockElement === this.canvas;
    });

    document.addEventListener('mousemove', (e) => {
      if (!this.isPointerLocked) return;
      this.yaw -= e.movementX * MOUSE_SENSITIVITY;
      this.pitch -= e.movementY * MOUSE_SENSITIVITY;
      this.pitch = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, this.pitch));
    });
  }

  loadMaze(maze: number[][]): void {
    this.maze = maze;
    this.mazeRows = maze.length;
    this.mazeCols = maze[0].length;

    this.entrance = [1, 1];
    this.exit = [this.mazeRows - 2, this.mazeCols - 2];

    this.resetPlayer();
    this.rebuildScene();
  }

  private resetPlayer(): void {
    this.yaw = 0;
    this.pitch = 0;
    const pos = this.gridToWorld(this.entrance[0], this.entrance[1]);
    this.camera.position.set(pos.x, PLAYER_HEIGHT, pos.z);
    this.autoPath = null;
    this.autoPathIndex = 0;
    this.autoPathEnabled = false;
  }

  private gridToWorld(row: number, col: number): { x: number; z: number } {
    return {
      x: col * CELL_SIZE + CELL_SIZE / 2,
      z: row * CELL_SIZE + CELL_SIZE / 2,
    };
  }

  private worldToGrid(x: number, z: number): [number, number] {
    return [Math.floor(z / CELL_SIZE), Math.floor(x / CELL_SIZE)];
  }

  private rebuildScene(): void {
    while (this.scene.children.length > 0) {
      const obj = this.scene.children[0];
      this.scene.remove(obj);
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    }

    const wallGeometry = new THREE.BoxGeometry(CELL_SIZE, WALL_HEIGHT, CELL_SIZE);
    const wallMaterial = new THREE.MeshStandardMaterial({
      color: 0x556677,
      roughness: 0.8,
    });

    const floorGeometry = new THREE.PlaneGeometry(CELL_SIZE, CELL_SIZE);

    for (let r = 0; r < this.mazeRows; r++) {
      for (let c = 0; c < this.mazeCols; c++) {
        if (this.maze[r][c] === 1) {
          const wall = new THREE.Mesh(wallGeometry, wallMaterial);
          wall.position.set(
            c * CELL_SIZE + CELL_SIZE / 2,
            WALL_HEIGHT / 2,
            r * CELL_SIZE + CELL_SIZE / 2
          );
          wall.castShadow = true;
          wall.receiveShadow = true;
          this.scene.add(wall);
        } else {
          let floorColor = 0x333344;
          if (r === this.entrance[0] && c === this.entrance[1]) {
            floorColor = 0x00aa44;
          } else if (r === this.exit[0] && c === this.exit[1]) {
            floorColor = 0xcc2222;
          }

          const floorMaterial = new THREE.MeshStandardMaterial({
            color: floorColor,
            roughness: 0.9,
          });
          const floor = new THREE.Mesh(floorGeometry, floorMaterial);
          floor.rotation.x = -Math.PI / 2;
          floor.position.set(
            c * CELL_SIZE + CELL_SIZE / 2,
            0,
            r * CELL_SIZE + CELL_SIZE / 2
          );
          floor.receiveShadow = true;
          this.scene.add(floor);

          const ceilMaterial = new THREE.MeshStandardMaterial({
            color: 0x222233,
            roughness: 0.9,
          });
          const ceil = new THREE.Mesh(floorGeometry, ceilMaterial);
          ceil.rotation.x = Math.PI / 2;
          ceil.position.set(
            c * CELL_SIZE + CELL_SIZE / 2,
            WALL_HEIGHT,
            r * CELL_SIZE + CELL_SIZE / 2
          );
          this.scene.add(ceil);
        }
      }
    }

    const ambient = new THREE.AmbientLight(0x222233, 0.3);
    this.scene.add(ambient);

    for (let r = 0; r < this.mazeRows; r++) {
      for (let c = 0; c < this.mazeCols; c++) {
        if (this.maze[r][c] === 0) {
          if ((r + c) % 4 === 0) {
            const light = new THREE.PointLight(0xffddaa, 1.5, CELL_SIZE * 5, 2);
            light.position.set(
              c * CELL_SIZE + CELL_SIZE / 2,
              WALL_HEIGHT - 0.2,
              r * CELL_SIZE + CELL_SIZE / 2
            );
            this.scene.add(light);
          }
        }
      }
    }
  }

  setAutoPath(path: [number, number][] | null): void {
    this.autoPath = path;
    this.autoPathIndex = 0;
    this.autoPathEnabled = path !== null && path.length > 0;
  }

  isAutoPathEnabled(): boolean {
    return this.autoPathEnabled;
  }

  onWin(cb: () => void): void {
    this.onWinCallback = cb;
  }

  onPositionUpdate(cb: (pos: [number, number]) => void): void {
    this.onPositionChange = cb;
  }

  getPlayerGridPosition(): [number, number] {
    return this.worldToGrid(this.camera.position.x, this.camera.position.z);
  }

  getPlayerYaw(): number {
    return this.yaw;
  }

  private checkCollision(x: number, z: number): boolean {
    const gridR = Math.floor(z / CELL_SIZE);
    const gridC = Math.floor(x / CELL_SIZE);

    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const r = gridR + dr;
        const c = gridC + dc;
        if (r < 0 || r >= this.mazeRows || c < 0 || c >= this.mazeCols) return true;
        if (this.maze[r][c] === 1) {
          const wallMinX = c * CELL_SIZE;
          const wallMaxX = (c + 1) * CELL_SIZE;
          const wallMinZ = r * CELL_SIZE;
          const wallMaxZ = (r + 1) * CELL_SIZE;

          const closestX = Math.max(wallMinX, Math.min(x, wallMaxX));
          const closestZ = Math.max(wallMinZ, Math.min(z, wallMaxZ));

          const dx = x - closestX;
          const dz = z - closestZ;

          if (dx * dx + dz * dz < COLLISION_RADIUS * COLLISION_RADIUS) {
            return true;
          }
        }
      }
    }
    return false;
  }

  private startRenderLoop(): void {
    const animate = () => {
      this.animationId = requestAnimationFrame(animate);
      const delta = this.clock.getDelta();
      this.update(delta);
      this.renderer.render(this.scene, this.camera);
    };
    animate();
  }

  private update(delta: number): void {
    if (this.maze.length === 0) return;

    if (this.autoPathEnabled && this.autoPath && this.autoPathIndex < this.autoPath.length) {
      const target = this.autoPath[this.autoPathIndex];
      const targetWorld = this.gridToWorld(target[0], target[1]);
      const dx = targetWorld.x - this.camera.position.x;
      const dz = targetWorld.z - this.camera.position.z;
      const dist = Math.sqrt(dx * dx + dz * dz);

      if (dist < 0.2) {
        this.autoPathIndex++;
        if (this.autoPathIndex >= this.autoPath.length) {
          this.autoPathEnabled = false;
        }
      } else {
        this.yaw = Math.atan2(-dx, -dz);
        const speed = Math.min(MOVE_SPEED * delta, dist);
        const newX = this.camera.position.x + (dx / dist) * speed;
        const newZ = this.camera.position.z + (dz / dist) * speed;

        if (!this.checkCollision(newX, newZ)) {
          this.camera.position.x = newX;
          this.camera.position.z = newZ;
        }
      }
    } else {
      const forward = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);
      const right = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);

      let moveX = 0;
      let moveZ = 0;

      if (this.keys['KeyW']) {
        moveX += forward.x;
        moveZ += forward.z;
      }
      if (this.keys['KeyS']) {
        moveX -= forward.x;
        moveZ -= forward.z;
      }
      if (this.keys['KeyA']) {
        moveX -= right.x;
        moveZ -= right.z;
      }
      if (this.keys['KeyD']) {
        moveX += right.x;
        moveZ += right.z;
      }

      if (moveX !== 0 || moveZ !== 0) {
        const len = Math.sqrt(moveX * moveX + moveZ * moveZ);
        moveX = (moveX / len) * MOVE_SPEED * delta;
        moveZ = (moveZ / len) * MOVE_SPEED * delta;

        const newX = this.camera.position.x + moveX;
        const newZ = this.camera.position.z + moveZ;

        if (!this.checkCollision(newX, this.camera.position.z)) {
          this.camera.position.x = newX;
        }
        if (!this.checkCollision(this.camera.position.x, newZ)) {
          this.camera.position.z = newZ;
        }
      }
    }

    this.camera.rotation.set(this.pitch, this.yaw, 0);

    const gridPos = this.getPlayerGridPosition();
    if (this.onPositionChange) {
      this.onPositionChange(gridPos);
    }

    if (
      gridPos[0] === this.exit[0] &&
      gridPos[1] === this.exit[1] &&
      this.onWinCallback
    ) {
      this.onWinCallback();
    }
  }

  resize(width: number, height: number): void {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  dispose(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
    }
    this.renderer.dispose();
  }
}
