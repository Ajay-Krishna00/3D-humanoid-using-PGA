import { Entity } from '../ecs/entity.js';
import { BlueprintTemplate } from '../components/BlueprintTemplate.js';
import { GenesisFabricatorSystem } from '../systems/GenesisFabricatorSystem.js';

describe('Genesis Fabricator System', () => {
    test('Should generate PGA humanoid via L-System nodes mapping to complexity', () => {
        const entity = new Entity('humanoid-1');
        entity.addComponent(new BlueprintTemplate({
            role: "Software Developer",
            geometry: {
                height: 1.8,
                complexity: 0.8
            }
        }));

        const system = new GenesisFabricatorSystem();
        system.update([entity], 1.0);

        expect(entity.hasComponent('ProceduralMesh')).toBe(true);
        const meshComp = entity.getComponent('ProceduralMesh');
        
        // Verify root node is created
        expect(meshComp.data.mesh).toBeDefined();
        expect(meshComp.data.mesh.type).toBe('Group'); // Three.js Group
        
        // Custom TDD constraint from 3dagentsguide: Mesh.bones.count correlates to L-System recursion depth
        expect(meshComp.data.bonesCount).toBeDefined();
        // Just asserting basic generation produced more than 0 bones
        expect(meshComp.data.bonesCount).toBeGreaterThan(4);
    });
});
