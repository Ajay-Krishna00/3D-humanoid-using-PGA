import { GenesisScene } from './scene.js';
import { Entity } from './ecs/entity.js';
import { BlueprintTemplate } from './components/BlueprintTemplate.js';
import { GenesisFabricatorSystem } from './systems/GenesisFabricatorSystem.js';

// Setup 3D Scene
const genesisScene = new GenesisScene('app');

// Setup ECS
const entities = [];
const fabricatorSystem = new GenesisFabricatorSystem();

// Create Humanoid Agent
const agent = new Entity('genesis-agent-alpha');
agent.addComponent(new BlueprintTemplate({
    role: "Anya PM",
    geometry: {
        height: 1.8,
        complexity: 1.2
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
            if (!genesisScene.scene.children.includes(mesh)) {
                mesh.userData.baseY = mesh.position.y;
                genesisScene.add(mesh);
                addChatLog(`Agent [${entity.id}] procedurally fabricated! Bones: ${entity.getComponent('ProceduralMesh').data.bonesCount}`, 'agent');
            }
            
            // animate floating effect
            const time = Date.now() * 0.001;
            mesh.position.y = mesh.userData.baseY + Math.sin(time * 2) * 0.05;
        }
    }

    genesisScene.render();
}
animate();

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
    
    try {
        const response = await fetch('http://localhost:3000/api/humanoid/chat', {
            method: 'POST',
            headers:{'Content-Type': 'application/json'},
            body: JSON.stringify({ message: text })
        });
        const doc = await response.json();
        addChatLog(doc.reply, 'agent');
    } catch (err) {
        addChatLog('Connection error to Matrix Server. Is server.js running?', 'agent');
    }
});

chatInput.addEventListener('keypress', (e) => {
    if(e.key === 'Enter') chatSend.click();
});
