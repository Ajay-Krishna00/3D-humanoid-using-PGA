import { Entity } from '../ecs/entity.js';
import { Component } from '../ecs/component.js';
import { System } from '../ecs/system.js';

class MockComponent extends Component {
  constructor(data) {
    super(data);
  }
}

class MockSystem extends System {
  constructor() {
    super();
    this.processed = 0;
  }
  update(entities) {
    for (let entity of entities) {
      if (entity.hasComponent('MockComponent')) {
        this.processed++;
      }
    }
  }
}

describe('ECS Core Architecture', () => {
  test('Entity should add and retrieve components', () => {
    const entity = new Entity('agent-1');
    const comp = new MockComponent({ val: 42 });
    
    entity.addComponent(comp);
    
    expect(entity.hasComponent('MockComponent')).toBe(true);
    expect(entity.getComponent('MockComponent').data.val).toBe(42);
  });

  test('System should process entities with required components', () => {
    const sys = new MockSystem();
    const e1 = new Entity('e1');
    const e2 = new Entity('e2');
    
    e1.addComponent(new MockComponent({ val: 1 }));
    // e2 has no component
    
    sys.update([e1, e2]);
    
    expect(sys.processed).toBe(1);
  });
});
