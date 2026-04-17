declare module "node:fs/promises" {
  export function readFile(path: string, encoding: "utf-8"): Promise<string>;
}

declare module "node:path" {
  export function resolve(...segments: string[]): string;
  export function extname(path: string): string;
}

declare const process: {
  readonly argv: string[];
  cwd(): string;
};

declare const console: {
  log(message?: unknown, ...optionalParams: unknown[]): void;
};
