import { readFileSync } from 'fs';
import { HttpRequestLog, RequestProfile } from './types';

export class TrafficParser {
  parseFile(filePath: string): HttpRequestLog[] {
    const content = readFileSync(filePath, 'utf-8');
    return content
      .split('\n')
      .filter(line => line.trim())
      .map(line => JSON.parse(line)) as HttpRequestLog[];
  }

  normalizePath(path: string): string {
    return path.replace(/\/\d+/g, '/{id}')
               .replace(/\/[a-f0-9-]{36}/g, '/{uuid}');
  }

  inferType(value: any): 'string' | 'number' | 'boolean' | 'null' | 'object' {
    if (value === null) return 'null';
    if (typeof value === 'string') return 'string';
    if (typeof value === 'number') return 'number';
    if (typeof value === 'boolean') return 'boolean';
    return 'object';
  }

  extractFields(body: Record<string, any> = {}): any[] {
    const fields: any[] = [];
    for (const [key, value] of Object.entries(body)) {
      fields.push({
        name: key,
        value,
        type: this.inferType(value)
      });
    }
    return fields;
  }
}
