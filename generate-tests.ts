import { TrafficParser } from './core/traffic-parser';
import { DataAnalyzer } from './core/data-analyzer';
import { TestGenerator } from './core/test-generator';

const TRAFFIC_FILE = './experiments/raw-traffic/sample-traffic.jsonl';
const OUTPUT_TEST = './experiments/generated-tests/task-service.generated.test.ts';

async function main() {
  console.log('🔍 Parsing traffic...');
  const parser = new TrafficParser();
  const logs = parser.parseFile(TRAFFIC_FILE);

  console.log('📊 Analyzing patterns...');
  const analyzer = new DataAnalyzer();
  const profiles = analyzer.analyze(logs);

  console.log('🧪 Generating tests...');
  const generator = new TestGenerator();
  generator.generateTestFile(profiles, OUTPUT_TEST);

  console.log(`✅ Generated tests saved to ${OUTPUT_TEST}`);
}

main().catch(console.error);
