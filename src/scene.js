import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';

export class GenesisScene {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        
        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0xf0f4f9); // Light background to match reference
        this.scene.fog = new THREE.Fog(0xf0f4f9, 20, 100);

        // Isometric Orthographic Camera setup
        const aspect = window.innerWidth / window.innerHeight;
        const d = 10;
        this.camera = new THREE.OrthographicCamera(-d * aspect, d * aspect, d, -d, 1, 1000);
        this.camera.position.set(20, 20, 20); // Isometric angle
        this.camera.lookAt(0, 0, 0);

        // Renderer setup
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.container.appendChild(this.renderer.domElement);
        
        // CSS2D Renderer setup
        this.labelRenderer = new CSS2DRenderer();
        this.labelRenderer.setSize(window.innerWidth, window.innerHeight);
        this.labelRenderer.domElement.style.position = 'absolute';
        this.labelRenderer.domElement.style.top = '0px';
        this.labelRenderer.domElement.style.pointerEvents = 'none'; // Critical: allow clicks to pass through to orbit/raycaster
        this.container.appendChild(this.labelRenderer.domElement);

        // Controls
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.enableRotate = true;

        this.colliders = []; // Track bounding boxes to prevent merging

        this.setupEnvironment();

        window.addEventListener('resize', this.onWindowResize.bind(this));
    }

    setupEnvironment() {
        // Soft Lights
        const ambient = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambient);

        const dirLight = new THREE.DirectionalLight(0xfff5e6, 1.2);
        dirLight.position.set(15, 25, 10);
        dirLight.castShadow = true;
        dirLight.shadow.mapSize.width = 2048;
        dirLight.shadow.mapSize.height = 2048;
        dirLight.shadow.camera.left = -15;
        dirLight.shadow.camera.right = 15;
        dirLight.shadow.camera.top = 15;
        dirLight.shadow.camera.bottom = -15;
        this.scene.add(dirLight);

        // Procedural Office Generation
        this.buildOffice();
    }

    createBox(width, height, depth, color, x, y, z, castShadow = true, isObstacle = true) {
        const geo = new THREE.BoxGeometry(width, height, depth);
        const mat = new THREE.MeshStandardMaterial({ color: color, roughness: 0.7 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, y, z);
        mesh.castShadow = castShadow;
        mesh.receiveShadow = true;
        this.scene.add(mesh);
        
        if (isObstacle) {
            this.registerCollider(mesh);
        }
        return mesh;
    }

    registerCollider(mesh) {
        mesh.updateMatrixWorld();
        const bbox = new THREE.Box3().setFromObject(mesh);
        this.colliders.push(bbox);
    }

    buildOffice() {
        const floorColor = 0xe8dcc7; // Wood-like light color
        const wallColor = 0xf5f3ee;
        const deskWood = 0xdab894;
        const deskMetal = 0x555555;
        
        // Floor (Not an obstacle for pathfinding/spawning)
        this.createBox(20, 0.5, 20, floorColor, 0, -0.25, 0, false, false);

        // L-Shape Walls
        this.createBox(20, 8, 0.5, wallColor, 0, 4, -9.75, true, true); // Back wall
        this.createBox(0.5, 8, 20, wallColor, -9.75, 4, 0, true, true); // Side wall

        // Desks & Chairs
        this.buildDesk(deskWood, deskMetal, -2, 0, -2, 0); // Main desk
        this.buildDesk(deskWood, deskMetal, 4, 0, -5, Math.PI / 2); // Side desk

        // Cabinets
        this.createBox(3, 5, 1.5, 0x8b7355, -7, 2.5, -8); // Tall wooden cabinet
        this.createBox(1.5, 2.5, 2, 0x444444, 2, 1.25, -2); // Small black filing cabinet

        // Plants
        this.buildPlant(-7, 0, 7);
        this.buildPlant(7, 0, -7);
    }

    buildDesk(woodColor, metalColor, px, py, pz, rotation) {
        const deskGroup = new THREE.Group();
        
        // Desk Top
        const topGeo = new THREE.BoxGeometry(5, 0.2, 2.5);
        const topMat = new THREE.MeshStandardMaterial({ color: woodColor, roughness: 0.6 });
        const top = new THREE.Mesh(topGeo, topMat);
        top.position.set(0, 2.4, 0);
        top.castShadow = true;
        top.receiveShadow = true;
        deskGroup.add(top);

        // Legs
        const legGeo = new THREE.BoxGeometry(0.2, 2.4, 0.2);
        const legMat = new THREE.MeshStandardMaterial({ color: metalColor, metalness: 0.5 });
        const positions = [
            [-2.3, 1.2, -1.1], [2.3, 1.2, -1.1],
            [-2.3, 1.2, 1.1], [2.3, 1.2, 1.1]
        ];
        
        positions.forEach(pos => {
            const leg = new THREE.Mesh(legGeo, legMat);
            leg.position.set(...pos);
            leg.castShadow = true;
            deskGroup.add(leg);
        });

        // Monitor
        const monitorBaseGeo = new THREE.BoxGeometry(0.8, 0.1, 0.6);
        const monitorStandGeo = new THREE.BoxGeometry(0.1, 0.6, 0.1);
        const screenGeo = new THREE.BoxGeometry(1.8, 1.0, 0.1);
        const blackMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.2 });

        const mBase = new THREE.Mesh(monitorBaseGeo, blackMat);
        mBase.position.set(0, 2.55, -0.5);
        mBase.castShadow = true;
        
        const mStand = new THREE.Mesh(monitorStandGeo, blackMat);
        mStand.position.set(0, 2.8, -0.5);
        mStand.castShadow = true;

        const mScreen = new THREE.Mesh(screenGeo, blackMat);
        mScreen.position.set(0, 3.3, -0.5);
        mScreen.castShadow = true;

        deskGroup.add(mBase, mStand, mScreen);

        // Chair
        const chairSeatGeo = new THREE.BoxGeometry(1.2, 0.2, 1.2);
        const chairBackGeo = new THREE.BoxGeometry(1.2, 1.5, 0.2);
        const chairMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.8 });
        
        const cSeat = new THREE.Mesh(chairSeatGeo, chairMat);
        cSeat.position.set(0, 1.4, 1.5);
        cSeat.castShadow = true;

        const cBack = new THREE.Mesh(chairBackGeo, chairMat);
        cBack.position.set(0, 2.15, 2.0);
        cBack.castShadow = true;

        const cLegGeo = new THREE.CylinderGeometry(0.1, 0.1, 1.4);
        const cLeg = new THREE.Mesh(cLegGeo, legMat);
        cLeg.position.set(0, 0.7, 1.5);
        cLeg.castShadow = true;

        deskGroup.add(cSeat, cBack, cLeg);

        // Position desk group in world
        deskGroup.position.set(px, py, pz);
        deskGroup.rotation.y = rotation;
        this.scene.add(deskGroup);
        this.registerCollider(deskGroup);
    }

    buildPlant(px, py, pz) {
        const potGeo = new THREE.CylinderGeometry(0.5, 0.4, 1.0);
        const potMat = new THREE.MeshStandardMaterial({ color: 0xdddddd });
        const pot = new THREE.Mesh(potGeo, potMat);
        pot.position.set(px, py + 0.5, pz);
        pot.castShadow = true;
        this.scene.add(pot);

        const plantGeo = new THREE.SphereGeometry(0.8, 8, 8);
        const plantMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.9 });
        const plant = new THREE.Mesh(plantGeo, plantMat);
        plant.position.set(px, py + 1.5, pz);
        plant.castShadow = true;
        
        // adding a bit of procedural noise shape to plant
        plant.scale.set(1, 1.5, 1);

        const group = new THREE.Group();
        group.add(pot);
        group.add(plant);
        this.scene.add(group);
        this.registerCollider(group);
    }

    add(object) {
        this.scene.add(object);
    }
    
    getSafeSpawnPosition(agentBoundingBox) {
        // Find a random spot on the 20x20 floor that doesn't intersect colliders
        for(let attempts=0; attempts<50; attempts++) {
            const rx = (Math.random() - 0.5) * 16;
            const rz = (Math.random() - 0.5) * 16;
            const testBox = agentBoundingBox.clone().translate(new THREE.Vector3(rx, 0, rz));
            
            // Check intersection against all office objects
            let overlaps = false;
            for(let block of this.colliders) {
                if (testBox.intersectsBox(block)) {
                    overlaps = true;
                    break;
                }
            }
            if (!overlaps) {
                return new THREE.Vector3(rx, 0, rz);
            }
        }
        return new THREE.Vector3(0,0,0); // Fallback
    }

    onWindowResize() {
        const aspect = window.innerWidth / window.innerHeight;
        const d = 10;
        this.camera.left = -d * aspect;
        this.camera.right = d * aspect;
        this.camera.top = d;
        this.camera.bottom = -d;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.labelRenderer.setSize(window.innerWidth, window.innerHeight);
    }

    render() {
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
        this.labelRenderer.render(this.scene, this.camera);
    }
}
