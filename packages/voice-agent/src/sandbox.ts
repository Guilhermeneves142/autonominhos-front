// Sandbox QuickJS (WASM): o código do modelo roda aqui, sem rede, sem arquivos, sem process.
// A única saída é a ponte `api.*`, implementada pelo host (agent.ts).
import { getQuickJS } from 'quickjs-emscripten';

export type Bridge = (operation: string, args: unknown) => Promise<unknown>;

export interface SandboxOptions {
  /** Nomes `grupo.operacao` que viram `api.grupo.operacao(args)`. */
  operations: string[];
  timeoutMs?: number;
  memoryLimitBytes?: number;
}

export type SandboxResult = { ok: true; value: unknown } | { ok: false; error: string };

function prelude(operations: string[]): string {
  const lines = ['const api = {};'];
  const groups = new Set(operations.map((o) => o.split('.')[0]));
  for (const g of groups) lines.push(`api[${JSON.stringify(g)}] = {};`);
  for (const op of operations) {
    const [g, m] = op.split('.');
    lines.push(
      `api[${JSON.stringify(g)}][${JSON.stringify(m)}] = (args) => __call(${JSON.stringify(op)}, JSON.stringify(args ?? {}))` +
        `.then((r) => JSON.parse(r), (e) => { throw new Error(String(e)); });`,
    );
  }
  return lines.join('\n');
}

export async function runInSandbox(code: string, bridge: Bridge, opts: SandboxOptions): Promise<SandboxResult> {
  const timeoutMs = opts.timeoutMs ?? 15_000;
  const QuickJS = await getQuickJS();
  const runtime = QuickJS.newRuntime();
  runtime.setMemoryLimit(opts.memoryLimitBytes ?? 32 * 1024 * 1024);
  runtime.setMaxStackSize(512 * 1024);
  const deadline = Date.now() + timeoutMs;
  runtime.setInterruptHandler(() => Date.now() > deadline); // corta laço infinito
  const vm = runtime.newContext();

  const pump = () => {
    if (vm.alive) runtime.executePendingJobs();
  };

  const callFn = vm.newFunction('__call', (nameHandle, argsHandle) => {
    const name = vm.getString(nameHandle);
    const promise = vm.newPromise();
    let args: unknown = {};
    try {
      args = JSON.parse(vm.getString(argsHandle));
    } catch {
      /* args vazio */
    }
    bridge(name, args)
      .then(
        (result) => {
          if (!vm.alive) return;
          const h = vm.newString(JSON.stringify(result ?? null));
          promise.resolve(h);
          h.dispose();
        },
        (err: unknown) => {
          if (!vm.alive) return;
          const h = vm.newString(err instanceof Error ? err.message : String(err));
          promise.reject(h);
          h.dispose();
        },
      )
      .finally(pump);
    return promise.handle;
  });
  vm.setProp(vm.global, '__call', callFn);
  callFn.dispose();

  try {
    vm.unwrapResult(vm.evalCode(prelude(opts.operations))).dispose();
    const evaluated = vm.evalCode(`(async () => {\n${code}\n})()`);
    const promiseHandle = vm.unwrapResult(evaluated);
    const settled = vm.resolvePromise(promiseHandle);
    promiseHandle.dispose();
    pump();

    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('Tempo esgotado ao executar o código.')), timeoutMs);
    });
    try {
      const result = await Promise.race([settled, timeout]);
      const handle = vm.unwrapResult(result);
      const value = vm.dump(handle);
      handle.dispose();
      return { ok: true, value };
    } finally {
      clearTimeout(timer);
    }
  } catch (err) {
    // Erros do QuickJS chegam como objeto { name, message } já "dumpado" pelo unwrapResult.
    const e = err as { message?: string; name?: string };
    return { ok: false, error: e?.message ? `${e.name ?? 'Error'}: ${e.message}` : String(err) };
  } finally {
    vm.dispose();
    runtime.dispose();
  }
}
