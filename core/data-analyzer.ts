import { HttpRequestLog, RequestProfile, FieldProfile } from './types';
import { TrafficParser } from './traffic-parser';

export class DataAnalyzer {
  private parser = new TrafficParser();

  analyze(logs: HttpRequestLog[]): RequestProfile[] {
    const profiles = new Map<string, any[]>();

    for (const log of logs) {
      if (!log.body) continue;
      const normPath = this.parser.normalizePath(log.path);
      const key = `${log.method} ${normPath}`;
      if (!profiles.has(key)) profiles.set(key, []);
      profiles.get(key)!.push(log.body);
    }

    const result: RequestProfile[] = [];
    for (const [key, bodies] of profiles.entries()) {
      const [method, normalizedPath] = key.split(' ');
      const allFields = bodies.flatMap(body => Object.entries(body));
      const fieldStats = new Map<string, any[]>();

      for (const [name, value] of allFields) {
        if (!fieldStats.has(name)) fieldStats.set(name, []);
        fieldStats.get(name)!.push(value);
      }

      const fields: FieldProfile[] = [];
      for (const [name, values] of fieldStats.entries()) {
        const types = values.map(v => this.parser.inferType(v));
        const dominantType = this.getMode(types);
        const uniqueValues = [...new Set(values)];
        const freq = values.length / bodies.length;

        // Простая эвристика аномалий: редкое поле (<10%) или уникальное значение
        const isAnomaly = freq < 0.1 || uniqueValues.length === values.length;

        fields.push({
          name,
          type: dominantType,
          values: uniqueValues.slice(0, 5), // top-5 значений
          frequency: freq,
          isAnomaly
        });
      }

      result.push({ method, normalizedPath, fields });
    }

    return result;
  }

  private getMode<T>(arr: T[]): T {
    const freq = new Map<T, number>();
    for (const item of arr) {
      freq.set(item, (freq.get(item) || 0) + 1);
    }
    return [...freq.entries()].reduce((a, b) => (a[1] > b[1] ? a : b))[0];
  }
}
