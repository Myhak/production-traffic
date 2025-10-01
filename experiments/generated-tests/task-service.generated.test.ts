// AUTO-GENERATED TESTS from production traffic
import { createTask, updateTask } from '../src/task-service';

test('should create task with valid data', () => {
  const input = {
  "name": "Alice",
  "email": "alice@company.com"
};
  const result = createTask(input);
  expect(result.id).toBeDefined();
  expect(result.name).toBe(input.name);
});

test('should reject task with invalid data', () => {
  const input = {
  "name": "invalid-email",
  "email": "invalid-email"
};
  expect(() => createTask(input)).toThrow();
});

