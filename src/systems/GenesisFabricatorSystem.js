import { System } from '../ecs/system.js';
import { ProceduralMesh } from '../components/ProceduralMesh.js';
import * as THREE from 'three';
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';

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

    getMaterial(type, defaultColor) {
        if (type === 'holographic_matte') {
            return new THREE.MeshPhysicalMaterial({
                color: defaultColor,
                transmission: 0.6,
                opacity: 0.8,
                transparent: true,
                roughness: 0.2,
                ior: 1.5
            });
        }
        return new THREE.MeshStandardMaterial({ color: defaultColor, roughness: 0.7 });
    }

    fabricate(config) {
        const root = new THREE.Group();
        root.name = `Humanoid_${config.agent_id || config.role || 'Agent'}`;
        let bc = 0;

        const height = config.geometry?.height || 1.8;
        let complexity = config.geometry?.complexity || 1.0;
        complexity = Math.max(0, Math.min(10, complexity)); // Clamp 0-10
        const materialStr = config.geometry?.material || 'standard';

        const headRadius = height * 0.1;
        const torsoLen = height * 0.4;
        const armLen = height * 0.35;
        const legLen = height * 0.45;

        // 1. Torso Base (Always Present)
        const torsoGeo = new THREE.CylinderGeometry(headRadius*1.5, headRadius*1.2, torsoLen, 16);
        const torsoMat = this.getMaterial(materialStr, 0x6366f1);
        const torso = new THREE.Mesh(torsoGeo, torsoMat);
        torso.position.y = legLen + torsoLen/2; // Stand on legs
        root.add(torso);
        bc++;

        // 2. Head & Neck
        const headGeo = new THREE.SphereGeometry(headRadius, 16, 16);
        const headMat = this.getMaterial(materialStr, 0x10b981);
        const head = new THREE.Mesh(headGeo, headMat);
        
        if (complexity >= 3) { // Spine/Neck joints
            const neck = new THREE.Mesh(new THREE.CylinderGeometry(headRadius*0.3, headRadius*0.4, headRadius*0.8), this.getMaterial(materialStr, 0x475569));
            neck.position.y = torsoLen/2 + headRadius*0.4;
            torso.add(neck);
            head.position.y = headRadius*0.8; 
            neck.add(head);
            bc += 2;
        } else { // Fixed Head
            head.position.y = torsoLen/2 + headRadius*0.8;
            torso.add(head);
            bc++;
        }

        // 3. WFC Upper/Lower Arms
        for (let side of [-1, 1]) {
            const shoulderX = side * (headRadius*1.6);
            const shoulderY = torsoLen/2 - headRadius*0.5;

            // Upper Arm
            const upArmLen = complexity >= 4 ? armLen/2 : armLen;
            const upArmGeo = new THREE.CylinderGeometry(headRadius*0.5, headRadius*0.4, upArmLen);
            upArmGeo.translate(0, -upArmLen/2, 0); // hinge at shoulder
            const upArm = new THREE.Mesh(upArmGeo, this.getMaterial(materialStr, 0x334155));
            upArm.position.set(shoulderX, shoulderY, 0);
            upArm.rotation.z = side * Math.PI / 12; // Natural resting arm angle
            torso.add(upArm);
            bc++;

            if (complexity >= 6) { // Articulated Shoulder ball
                const shoulderJoint = new THREE.Mesh(new THREE.SphereGeometry(headRadius*0.6), this.getMaterial(materialStr, 0x1e293b));
                upArm.add(shoulderJoint);
                bc++;
            }

            if (complexity >= 4) { // Forearm & Elbows
                const forArmLen = armLen/2;
                const forArmGeo = new THREE.CylinderGeometry(headRadius*0.4, headRadius*0.3, forArmLen);
                forArmGeo.translate(0, -forArmLen/2, 0);
                const forArm = new THREE.Mesh(forArmGeo, this.getMaterial(materialStr, 0x475569));
                forArm.position.set(0, -upArmLen, 0);
                forArm.rotation.x = -Math.PI / 12; // slight bend at elbow
                upArm.add(forArm);
                bc++;

                if (complexity >= 6) { // Elbow joint
                    const elbow = new THREE.Mesh(new THREE.SphereGeometry(headRadius*0.45), this.getMaterial(materialStr, 0x1e293b));
                    forArm.add(elbow);
                    bc++;
                }

                if (complexity >= 7) { // Hand / Manipulator Arrays
                    const handGeo = complexity >= 10 ? new THREE.BoxGeometry(headRadius*0.4, headRadius*0.7, headRadius*0.2) : new THREE.SphereGeometry(headRadius*0.35);
                    if (complexity >= 10) handGeo.translate(0, -headRadius*0.35, 0);
                    const hand = new THREE.Mesh(handGeo, this.getMaterial(materialStr, 0x94a3b8));
                    hand.position.set(0, -forArmLen, 0);
                    forArm.add(hand);
                    bc++;
                }
            }
        }

        // 4. WFC Upper/Lower Legs
        for (let side of [-1, 1]) {
            const hipX = side * (headRadius*0.8);
            const hipY = -torsoLen/2;

            // Thigh
            const upLegLen = complexity >= 3 ? legLen/2 : legLen;
            const upLegGeo = new THREE.CylinderGeometry(headRadius*0.6, headRadius*0.5, upLegLen);
            upLegGeo.translate(0, -upLegLen/2, 0);
            const upLeg = new THREE.Mesh(upLegGeo, this.getMaterial(materialStr, 0x1e293b));
            upLeg.position.set(hipX, hipY, 0);
            torso.add(upLeg);
            bc++;

            if (complexity >= 3) { // Calves & Knees
                const calfLen = legLen/2;
                const calfGeo = new THREE.CylinderGeometry(headRadius*0.5, headRadius*0.3, calfLen);
                calfGeo.translate(0, -calfLen/2, 0);
                const calf = new THREE.Mesh(calfGeo, this.getMaterial(materialStr, 0x0f172a));
                calf.position.set(0, -upLegLen, 0);
                upLeg.add(calf);
                bc++;

                if (complexity >= 6) { // Knee joint
                    const knee = new THREE.Mesh(new THREE.SphereGeometry(headRadius*0.55), this.getMaterial(materialStr, 0x334155));
                    calf.add(knee);
                    bc++;
                }

                if (complexity >= 7) { // Foot base
                    const footGeo = new THREE.BoxGeometry(headRadius*0.6, headRadius*0.25, headRadius*1.0);
                    footGeo.translate(0, -headRadius*0.125, headRadius*0.25); // stick forward
                    const foot = new THREE.Mesh(footGeo, this.getMaterial(materialStr, 0x475569));
                    foot.position.set(0, -calfLen, 0);
                    calf.add(foot);
                    bc++;
                }
            }
        }

        // 5. CSS2D Name Tag (Role instead of ID based on feedback)
        const nameDiv = document.createElement('div');
        nameDiv.className = 'agent-label';
        nameDiv.textContent = config.role || config.agent_id || 'Unknown Role';
        const label = new CSS2DObject(nameDiv);
        label.position.set(0, height * 1.05, 0); 
        root.add(label);

        root.userData.config = config;

        return new ProceduralMesh(root, bc);
    }
}
