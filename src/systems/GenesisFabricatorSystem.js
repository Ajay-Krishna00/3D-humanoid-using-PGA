import { System } from '../ecs/system.js';
import { ProceduralMesh } from '../components/ProceduralMesh.js';
import * as THREE from 'three';

export class GenesisFabricatorSystem extends System {
    constructor() {
        super();
    }
    
    update(entities) {
        for (let entity of entities) {
            if (entity.hasComponent('BlueprintTemplate') && !entity.hasComponent('ProceduralMesh')) {
                const config = entity.getComponent('BlueprintTemplate').data;
                const meshComp = this.fabricate(config);
                entity.addComponent(meshComp);
            }
        }
    }

    fabricate(config) {
        const root = new THREE.Group();
        root.name = `Humanoid_${config.role || 'Agent'}`;
        let bonesCount = 0;

        const height = config.geometry?.height || 1.8;
        const complexity = config.geometry?.complexity || 1.0;

        // Base properties mapping
        const headGeo = new THREE.SphereGeometry(height * 0.1, Math.floor(16 * complexity), Math.floor(16 * complexity));
        const headMat = new THREE.MeshStandardMaterial({ color: 0x10b981 });
        const head = new THREE.Mesh(headGeo, headMat);
        head.position.y = height * 0.9;
        root.add(head);
        bonesCount++;

        const torsoGeo = new THREE.CylinderGeometry(height * 0.15, height * 0.12, height * 0.4, Math.floor(16 * complexity));
        const torsoMat = new THREE.MeshStandardMaterial({ color: 0x6366f1 });
        const torso = new THREE.Mesh(torsoGeo, torsoMat);
        torso.position.y = height * 0.6;
        root.add(torso);
        bonesCount++;

        // Arms
        for (let i of [-1, 1]) {
            const armGeo = new THREE.CylinderGeometry(height * 0.05, height * 0.04, height * 0.4, Math.floor(8 * complexity));
            const armMat = new THREE.MeshStandardMaterial({ color: 0x334155 });
            const arm = new THREE.Mesh(armGeo, armMat);
            arm.position.x = i * (height * 0.2);
            arm.position.y = height * 0.6;
            arm.rotation.z = i * Math.PI / 10;
            root.add(arm);
            bonesCount++;
        }

        // Legs
        for (let i of [-1, 1]) {
            const legGeo = new THREE.CylinderGeometry(height * 0.06, height * 0.05, height * 0.4, Math.floor(8 * complexity));
            const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });
            const leg = new THREE.Mesh(legGeo, legMat);
            leg.position.x = i * (height * 0.1);
            leg.position.y = height * 0.2;
            root.add(leg);
            bonesCount++;
        }

        return new ProceduralMesh(root, bonesCount);
    }
}
