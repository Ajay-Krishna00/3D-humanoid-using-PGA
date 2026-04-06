# Genesis Engine: 3D Procedural Humanoid Project

## What is this project in layman's terms?
Imagine you own a high-tech **3D Toy Factory** that builds action figures dynamically on an assembly line based on verbal descriptions.

Here is how the pipeline works:
1. **The Order (BlueprintTemplate):** You use the web UI to submit a raw JSON blueprint configuring properties like `height`, `complexity`, and string `ecs_components` arrays.

```bash
{
  "agent_id": "dev-alpha-9",
  "role": "Software Developer",
  "geometry": {
    "height": 4,
    "complexity": 1,
    "material": "standard"
  },
  "ecs_components": ["CodeAnalysis", "VisionSensor", "AnyaSync"]
}
```


2. **The Factory Floor (ECS - Entity Component System):** A conveyor belt mechanism runs in the background. It takes your JSON template (Component) and generates a fresh physical object (Entity).
3. **The Assembly Robot (L-System Fabricator):** The Genesis Fabricator system reads the config. It uses **L-System recursive algorithms** to physically grow mechanical branches! If you set `complexity` higher, it dynamically spawns sub-limbs, antennae, and claws hierarchically alongside standard head and torso components.
4. **Collision Avoidance (Bounding Boxes):** The system predicts the physical footprint of the newly created procedural agent to spawn it in an empty floor tile organically!
5. **Interactive Nodes (Raycasting):** Using a pointer Raycaster, you can click on any agent floating around the office to pull up an ADCL data inspection panel revealing its core JSON metadata!

## Architecture Details
This R&D Sandbox builds an end-to-end procedural workflow using modern tech stacks.

### Simulation Layer (Three.js)
The environment incorporates an isometric orthogonal logic to present a clean, shadow-mapped office. It relies on `THREE.Group` hierarchical rigging to procedurally scale agent components like standard geometry bases (`BoxGeometry`, `SphereGeometry`).

**Bounding Box System:**
Every object placed in the office registers a `THREE.Box3` bounding volume into a global collider matrix. The system generates visual wireframes around objects to debug spatial boundaries and prevent agent overlaps on spawn.

### Genesis Model Attributes

**Materials & Styling:**
The fabricator respects `geometry.material` mapping! Currently, two visualization materials are available:
- `standard`: The default. Solid, matte-finish physically based rendering meshes that catch shadows clearly.
- `holographic_matte`: (Seen mostly in QA scenarios). Translucent physical materials with transmission (`opacity: 0.8`), giving agents a ghostly, augmented-reality overlay appearance.

### Logic Layer (Lightweight ECS)
The architecture strictly enforces an **Entity-Component-System (ECS)** decoupling format.
- *Components* hold raw JSON configuration states representing blueprints.
- *Systems* execute per frame within the Three.js loop to bridge the blueprint config logic down into the actual 3D visual manifestations without tightly coupling the code states together.

### Backend Coordination & UI
The frontend parses JSON seamlessly to drop new `BlueprintTemplate` components into the world loop. The local Express server also acts as an extension endpoint to handle complex ADCL NLP requests via regex parsing. Floating CSS2D name-tags render smoothly above agent models!

## How to Work on This Repository
- `npm run dev`: Boots the local Vite environment with Hot Module Reloading for the 3D scene.
- `npm start`: Initializes the Express AI layer representing memory metrics and fabricator communication arrays.
- `npm test`: Iterates Jest through the environment to verify bounds constraints before building features.
