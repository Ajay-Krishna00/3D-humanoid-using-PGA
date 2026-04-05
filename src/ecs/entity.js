export class Entity {
    constructor(id) {
        this.id = id;
        this.components = new Map();
    }
    addComponent(comp) { 
        this.components.set(comp.constructor.name, comp); 
    }
    getComponent(name) { 
        return this.components.get(name); 
    }
    hasComponent(name) {
        return this.components.has(name);
    }
}
