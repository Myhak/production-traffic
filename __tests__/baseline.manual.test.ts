import { createTask } from '../src/task-service';

test('manual: create valid task', () => {
  const task = createTask({ name: 'Test', email: 'a@b.com' });
  expect(task.id).toBeDefined();
});

// Нет теста на невалидный email → баг не будет пойман
