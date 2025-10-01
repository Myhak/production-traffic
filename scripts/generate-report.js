// scripts/generate-report.js
const fs = require('fs');
const { execSync } = require('child_process');

function getCoverage() {
  try {
    const coverageJson = JSON.parse(fs.readFileSync('coverage/coverage-summary.json', 'utf8'));
    return coverageJson.total.lines.pct / 100;
  } catch (e) {
    console.warn('⚠️ Файл покрытия не найден. Запустите `npm run test:coverage`');
    return 0;
  }
}

function getMutationScore() {
  try {
    const report = fs.readFileSync('reports/mutation/mutation-report.json', 'utf8');
    const data = JSON.parse(report);
    const total = data.metrics.killed + data.metrics.survived;
    return total > 0 ? data.metrics.killed / total : 0;
  } catch (e) {
    console.warn('⚠️ Mutation-отчёт не найден. Запустите `npm run mutation`');
    return 0;
  }
}

function checkEmailBug() {
  // Простая эвристика: если есть тест с "invalid-email", и он вызывает ошибку — баг пойман
  try {
    const testContent = fs.readFileSync('__tests__/task-service.generated.test.ts', 'utf8');
    return testContent.includes('invalid-email') && testContent.includes('.toThrow()');
  } catch (e) {
    return false;
  }
}

function main() {
  console.log('📊 Генерация отчёта для дашборда...');

  const generated = {
    coverage: getCoverage(),
    mutationScore: getMutationScore(),
    caughtEmailBug: checkEmailBug()
  };

  // Для baseline — запустим отдельно (упрощённо)
  const baselineCoverage = 0.78; // из отчёта
  const baselineMutation = 0.43; // из отчёта
  const baselineCaughtBug = false;

  const report = {
    generated,
    baseline: {
      coverage: baselineCoverage,
      mutationScore: baselineMutation,
      caughtEmailBug: baselineCaughtBug
    },
    timestamp: new Date().toISOString()
  };

  fs.writeFileSync('dashboard/report-data.json', JSON.stringify(report, null, 2));
  console.log('✅ Отчёт сохранён: dashboard/report-data.json');
  console.log('\nОткройте в браузере:');
  console.log('  file://' + __dirname.replace('scripts', 'dashboard/index.html'));
}

main();