// Generates src/schema.d.ts from the autonominhos-back OpenAPI contract (ADR-0019).
//
//   pnpm --filter @app/api gen                 # reads ../autonominhos-back/openapi.json (repositories side by side)
//   OPENAPI_URL=http://localhost:3333/docs-json pnpm --filter @app/api gen   # or from the running API
//   pnpm --filter @app/api gen:check           # fails if the generated file is out of date
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import openapiTS, { astToString } from 'openapi-typescript';

const here = fileURLToPath(new URL('.', import.meta.url));
const defaultPath = fileURLToPath(new URL('../../../../autonominhos-back/openapi.json', import.meta.url));
const source = process.env.OPENAPI_URL ?? defaultPath;
const output = `${here}../src/schema.d.ts`;

if (!process.env.OPENAPI_URL && !existsSync(defaultPath)) {
  console.error(`✗ Não achei ${defaultPath}.\n  Clone o autonominhos-back ao lado deste repositório ou use OPENAPI_URL.`);
  process.exit(1);
}

const input = source.startsWith('http') ? new URL(source) : pathToFileURL(source);
const ast = await openapiTS(input, { alphabetize: true, exportType: true });
const header =
  '// GERADO por `pnpm --filter @app/api gen` a partir do openapi.json do autonominhos-back.\n' +
  '// Não edite à mão: mude a API e gere de novo.\n\n';
const content = header + astToString(ast);

if (process.argv.includes('--check')) {
  const current = existsSync(output) ? readFileSync(output, 'utf8') : '';
  if (current !== content) {
    console.error('✗ src/schema.d.ts está desatualizado. Rode: pnpm --filter @app/api gen');
    process.exit(1);
  }
  console.log('✓ src/schema.d.ts em dia com o contrato.');
} else {
  writeFileSync(output, content);
  console.log(`✓ src/schema.d.ts gerado de ${source}`);
}
