import { GenesisScene } from './scene.js';
import { Entity } from './ecs/entity.js';
import { BlueprintTemplate } from './components/BlueprintTemplate.js';
import { GenesisFabricatorSystem } from './systems/GenesisFabricatorSystem.js';
import * as THREE from 'three';


// Setup 3D Scene
const genesisScene = new GenesisScene('app');

// Setup ECS
const entities = [];
const fabricatorSystem = new GenesisFabricatorSystem();

// Create Initial Humanoid Agent
const agent = new Entity('genesis-agent-alpha');
agent.addComponent(new BlueprintTemplate({
    agent_id: "genesis-agent-alpha",
    role: "Anya PM",
    geometry: {
        height: 5.5,
        complexity: 1.0
    }
}));
entities.push(agent);

// Render Loop
function animate() {
    requestAnimationFrame(animate);
    
    // ECS tick
    fabricatorSystem.update(entities);
    
    // Sync ProceduralMesh -> 3D Scene
    for (let entity of entities) {
        if (entity.hasComponent('ProceduralMesh')) {
            const mesh = entity.getComponent('ProceduralMesh').data.mesh;
            const bonesCount = entity.getComponent('ProceduralMesh').data.bonesCount;
            if (!genesisScene.scene.children.includes(mesh)) {
                
                // Compute the newly spawned agent's footprint Bounding Box
                mesh.updateMatrixWorld();
                const agentBox = new THREE.Box3().setFromObject(mesh);
                
                // Ask the scene for a coordinate that avoids desk mergers!
                const safePos = genesisScene.getSafeSpawnPosition(agentBox);
                
                // Position humanoid safely
                mesh.position.copy(safePos); 
                mesh.rotation.y = Math.random() * Math.PI * 2; 
                mesh.userData.baseY = mesh.position.y;
                mesh.updateMatrixWorld(); // Important: update matrix before registering
                genesisScene.add(mesh);
                genesisScene.registerCollider(mesh); // Ensure agents don't spawn inside EACH OTHER
                
                addChatLog(`Agent [${entity.id}] safely placed at (${safePos.x.toFixed(1)}, ${safePos.z.toFixed(1)})!`, 'agent');
                addChatLog(`Try querying: "test coverage", "node score", or "transform"`, 'agent');
            }
            
            // animate floating effect
            const time = Date.now() * 0.001;
            mesh.position.y = mesh.userData.baseY + Math.sin(time * 2) * 0.05;
        }
    }

    genesisScene.render();
}
// UI / Chatbot Integration
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');
const chatBox = document.getElementById('chat-box');

function addChatLog(msg, type) {
    const el = document.createElement('div');
    el.className = `msg-${type}`;
    el.innerText = `> ${msg}`;
    chatBox.appendChild(el);
    chatBox.scrollTop = chatBox.scrollHeight;
}

chatSend.addEventListener('click', async () => {
    const text = chatInput.value.trim();
    if(!text) return;
    
    addChatLog(text, 'user');
    chatInput.value = '';
    
    // Try Parsing JSON first (strip single line // comments and trailing commas)
    let isJson = false;
    let jsonObj = null;
    try {
        let cleanText = text.replace(/\/\/.*$/gm, '').trim();
        cleanText = cleanText.replace(/,\s*([}\]])/g, '$1'); // Strip trailing commas before objects/arrays close
        jsonObj = JSON.parse(cleanText);
        isJson = true;
    } catch(e) {
        console.error("JSON parse failed:", e);
    }

    if (isJson && jsonObj.geometry) {
        addChatLog(`Parsing JSON blueprint... Spawning new entity.`, 'agent');
        
        let agentId = jsonObj.agent_id || `agent-${Date.now()}`;
        const newAgent = new Entity(agentId);
        newAgent.addComponent(new BlueprintTemplate(jsonObj));
        entities.push(newAgent);
        
        return; // Skip NLP backend if JSON is provided directly
    }

    try {
        const response = await fetch('http://localhost:3000/api/humanoid/chat', {
            method: 'POST',
            headers:{'Content-Type': 'application/json'},
            body: JSON.stringify({ message: text })
        });
        const doc = await response.json();
        addChatLog(doc.reply, 'agent');
        
        if (doc.action === 'FABRICATE' && doc.config) {
            let agentId = doc.config.agent_id || `agent-${Date.now()}`;
            const newAgent = new Entity(agentId);
            newAgent.addComponent(new BlueprintTemplate(doc.config));
            entities.push(newAgent);
        }
        
    } catch (err) {
        console.error(err);
        addChatLog('Connection error to Matrix Server. Is server.js running?', 'agent');
    }
});

// Enter key support
chatInput.addEventListener('keypress', (e) => {
    if(e.key === 'Enter') chatSend.click();
});

// Auto-focus the chat so typing just works smoothly
window.onload = () => {
    chatInput.focus();
};

// Raycaster Setup for Agent Clicking
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const metadataPanel = document.getElementById('metadata-panel');
const metadataContent = document.getElementById('metadata-content');

window.addEventListener('pointerdown', (event) => {
    // Avoid clicking on UI elements
    if (event.target.closest('#ui-layer') || event.target.closest('#metadata-panel')) return;

    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, genesisScene.camera);
    const intersects = raycaster.intersectObjects(genesisScene.scene.children, true);

    let clickedAgent = null;

    for (let i = 0; i < intersects.length; i++) {
        let object = intersects[i].object;
        while (object && object !== genesisScene.scene) {
            if (object.name && object.name.startsWith('Humanoid_') && object.userData.config) {
                clickedAgent = object;
                break;
            }
            object = object.parent;
        }
        if (clickedAgent) break;
    }

    if (clickedAgent) {
        metadataPanel.classList.remove('hidden');
        metadataContent.textContent = JSON.stringify(clickedAgent.userData.config, null, 2);
    } else {
        metadataPanel.classList.add('hidden');
    }
});

// Start the simulation loop
animate();
