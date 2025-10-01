export interface HttpRequestLog {
  method: string;
  path: string;
  body?: Record<string, any>;
  headers?: Record<string, string>;
  timestamp: string;
}

export interface FieldProfile {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'null' | 'object';
  values: any[];
  frequency: number;
  isAnomaly: boolean;
}

export interface RequestProfile {
  normalizedPath: string;
  method: string;
  fields: FieldProfile[];
}
