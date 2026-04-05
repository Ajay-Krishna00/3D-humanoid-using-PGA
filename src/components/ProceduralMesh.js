import { Component } from '../ecs/component.js';

export class ProceduralMesh extends Component {
    constructor(mesh, bonesCount) {
        super({ mesh, bonesCount });
    }
}
