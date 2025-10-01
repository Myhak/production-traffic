import { writeFileSync } from 'fs';
import { RequestProfile } from './types';
import { faker } from '@faker-js/faker';

export class TestGenerator {
  generateTestFile(profiles: RequestProfile[], outputPath: string) {
    let content = `// AUTO-GENERATED TESTS from production traffic\n`;
    content += `import { createTask, updateTask } from '../src/task-service';\n\n`;

    for (const profile of profiles) {
      if (profile.method === 'POST' && profile.normalizedPath === '/tasks') {
        content += this.generateCreateTests(profile);
      }
      if (profile.method === 'PATCH' && profile.normalizedPath === '/tasks/{id}') {
        content += this.generateUpdateTests(profile);
      }
    }

    writeFileSync(outputPath, content);
  }

  private generateCreateTests(profile: RequestProfile): string {
    let testCode = '';
    const validInputs: Record<string, any> = {};
    const invalidInputs: Record<string, any> = {};

    for (const field of profile.fields) {
      if (field.values.length > 0) {
        validInputs[field.name] = field.values[0];
        if (field.isAnomaly) {
          // Генерируем негативный сценарий
          if (field.type === 'string') invalidInputs[field.name] = 'invalid-email';
          if (field.type === 'number') invalidInputs[field.name] = -1;
        }
      } else {
        // Используем Faker как fallback
        if (field.name.includes('email')) validInputs[field.name] = faker.internet.email();
        else if (field.name === 'name') validInputs[field.name] = faker.person.firstName();
        else validInputs[field.name] = 'default';
      }
    }

    testCode += `test('should create task with valid data', () => {\n`;
    testCode += `  const input = ${JSON.stringify(validInputs, null, 2)};\n`;
    testCode += `  const result = createTask(input);\n`;
    testCode += `  expect(result.id).toBeDefined();\n`;
    testCode += `  expect(result.name).toBe(input.name);\n`;
    testCode += `});\n\n`;

    if (Object.keys(invalidInputs).length > 0) {
      testCode += `test('should reject task with invalid data', () => {\n`;
      testCode += `  const input = ${JSON.stringify(invalidInputs, null, 2)};\n`;
      testCode += `  expect(() => createTask(input)).toThrow();\n`;
      testCode += `});\n\n`;
    }

    return testCode;
  }

  private generateUpdateTests(profile: RequestProfile): string {
    let testCode = '';
    const partialUpdate: Record<string, any> = {};
    for (const field of profile.fields) {
      if (field.values.length > 0) {
        partialUpdate[field.name] = field.values[0];
      }
    }

    testCode += `test('should update task partially', () => {\n`;
    testCode += `  const created = createTask({ name: 'Initial', email: 'test@example.com' });\n`;
    testCode += `  const updated = updateTask(created.id, ${JSON.stringify(partialUpdate, null, 2)});\n`;
    testCode += `  expect(updated.name).toBeDefined();\n`;
    testCode += `});\n\n`;

    return testCode;
  }
}
