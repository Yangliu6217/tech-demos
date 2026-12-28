export type SnippetValue = string | number | boolean | string[] | undefined;

export type SnippetProp = {
  name: string;
  value: SnippetValue;
};

function serializeValue(value: Exclude<SnippetValue, undefined>): string {
  if (typeof value === "string") {
    return JSON.stringify(value);
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return JSON.stringify(value);
}

export function serializeJsxProp(name: string, value: SnippetValue): string | null {
  if (value === undefined) return null;
  if (typeof value === "boolean") {
    return value ? name : `${name}={false}`;
  }
  if (typeof value === "string") {
    return `${name}=${JSON.stringify(value)}`;
  }
  return `${name}={${serializeValue(value)}}`;
}

export function generateJsxSnippet(
  componentName: string,
  props: SnippetProp[],
  options?: { children?: string; selfClosing?: boolean },
): string {
  const serialized = props
    .map((prop) => serializeJsxProp(prop.name, prop.value))
    .filter((line): line is string => Boolean(line));

  const indent = serialized.map((line) => `  ${line}`).join("\n");
  const open = serialized.length > 0 ? `<${componentName}\n${indent}\n` : `<${componentName}`;

  if (options?.children) {
    return `${open}${serialized.length > 0 ? ">" : ">"}\n  ${options.children}\n</${componentName}>`;
  }

  if (options?.selfClosing !== false) {
    return serialized.length > 0 ? `${open}/>` : `<${componentName} />`;
  }

  return serialized.length > 0 ? `${open}></${componentName}>` : `<${componentName}></${componentName}>`;
}

export function generateInstallCommand(registryName: string): string {
  return `bunx shadcn@latest add @react-bits/${registryName}`;
}

export function generateUsageSnippet(options: {
  componentName: string;
  importPath: string;
  props: SnippetProp[];
  children?: string;
}): string {
  const importLine = `import ${options.componentName} from "${options.importPath}";`;
  const jsx = generateJsxSnippet(options.componentName, options.props, {
    children: options.children,
    selfClosing: !options.children,
  });
  return `${importLine}\n\n${jsx}`;
}

export function generateCopyPayload(options: {
  registryName: string;
  componentName: string;
  importPath: string;
  props: SnippetProp[];
  children?: string;
}): string {
  return `${generateInstallCommand(options.registryName)}\n\n${generateUsageSnippet(options)}`;
}
