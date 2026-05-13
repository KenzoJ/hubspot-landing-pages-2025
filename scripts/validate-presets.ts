import * as fs from 'fs';
import * as path from 'path';

export type FieldInfo = {
  type: string;
  inheritedValue: Record<string, string> | null;
  defaultValue: unknown;
};

export type CompareResult = {
  validFields: string[];
  orphanedFields: string[];
  missingRequiredFields: string[];
  missingInheritedFields: string[];
};

export type PresetChanges = CompareResult;

function useColor(): boolean {
  return Boolean(process.stdout.isTTY) && !process.env.NO_COLOR;
}

function ansi(code: number, text: string): string {
  if (!useColor()) {
    return text;
  }
  return `\x1b[${code}m${text}\x1b[0m`;
}

export function yellow(text: string): string {
  return ansi(33, text);
}

export function red(text: string): string {
  return ansi(31, text);
}

export function green(text: string): string {
  return ansi(32, text);
}

type SchemaFieldInput = {
  name: string;
  type: string;
  children?: SchemaFieldInput[];
  inherited_value?: { property_value_paths?: Record<string, string> };
  default?: unknown;
};

export function traverseFields(fields: SchemaFieldInput[]): Map<string, FieldInfo> {
  const out = new Map<string, FieldInfo>();

  function walk(prefix: string, list: SchemaFieldInput[]) {
    for (const field of list) {
      const key = prefix ? `${prefix}.${field.name}` : field.name;
      if (field.type === 'group' && field.children?.length) {
        walk(key, field.children);
      } else {
        const inheritedPaths = field.inherited_value?.property_value_paths;
        out.set(key, {
          type: field.type,
          inheritedValue: inheritedPaths ?? null,
          defaultValue: field.default !== undefined ? field.default : null,
        });
      }
    }
  }

  walk('', fields);
  return out;
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export function traversePreset(preset: Record<string, unknown>): Map<string, unknown> {
  const out = new Map<string, unknown>();

  let root: Record<string, unknown> = preset;
  if ('styles' in preset && isPlainObject(preset.styles)) {
    root = preset.styles as Record<string, unknown>;
  }

  function walk(prefix: string, obj: Record<string, unknown>) {
    for (const [k, v] of Object.entries(obj)) {
      if (k === 'name' || k === 'label') {
        continue;
      }
      const key = prefix ? `${prefix}.${k}` : k;
      if (isPlainObject(v)) {
        walk(key, v);
      } else {
        out.set(key, v);
      }
    }
  }

  walk('', root);
  return out;
}

function presetKeyMatchesSchemaField(presetKey: string, schemaKey: string, field: FieldInfo): boolean {
  if (presetKey === schemaKey) {
    return true;
  }
  if (presetKey.startsWith(`${schemaKey}.`)) {
    if (field.type === 'font' || field.type === 'color') {
      return true;
    }
  }
  return false;
}

function schemaFieldSatisfiedByPreset(schemaKey: string, field: FieldInfo, presetValues: Map<string, unknown>): boolean {
  if (presetValues.has(schemaKey)) {
    return true;
  }
  if (field.type === 'font' || field.type === 'color') {
    const prefix = `${schemaKey}.`;
    for (const k of presetValues.keys()) {
      if (k.startsWith(prefix)) {
        return true;
      }
    }
  }
  return false;
}

export function comparePresetToSchema(
  presetValues: Map<string, unknown>,
  schemaFields: Map<string, FieldInfo>
): CompareResult {
  const validFields: string[] = [];
  const orphanedFields: string[] = [];

  for (const presetKey of presetValues.keys()) {
    let matched = false;
    for (const [schemaKey, field] of schemaFields) {
      if (presetKeyMatchesSchemaField(presetKey, schemaKey, field)) {
        validFields.push(presetKey);
        matched = true;
        break;
      }
    }
    if (!matched) {
      orphanedFields.push(presetKey);
    }
  }

  const missingRequiredFields: string[] = [];
  const missingInheritedFields: string[] = [];

  for (const [schemaKey, field] of schemaFields) {
    const satisfied = schemaFieldSatisfiedByPreset(schemaKey, field, presetValues);
    if (satisfied) {
      continue;
    }
    if (field.inheritedValue != null) {
      missingInheritedFields.push(schemaKey);
    } else {
      missingRequiredFields.push(schemaKey);
    }
  }

  return {
    validFields,
    orphanedFields,
    missingRequiredFields,
    missingInheritedFields,
  };
}

export function displayPresetNotifications(
  presetName: string,
  changes: PresetChanges,
  fieldMap: Map<string, FieldInfo>
): boolean {
  const hasOrphaned = changes.orphanedFields.length > 0;
  const hasMissingRequired = changes.missingRequiredFields.length > 0;

  if (hasOrphaned) {
    console.log(`Orphaned fields in preset "${presetName}":`);
    for (const f of changes.orphanedFields) {
      console.log(`  ${f}`);
    }
  }

  if (hasMissingRequired) {
    console.log('Fields requiring manual values');
    for (const f of changes.missingRequiredFields) {
      const info = fieldMap.get(f);
      const def = info?.defaultValue;
      if (def !== undefined && def !== null) {
        console.log(`Default: ${String(def)}`);
      }
    }
    return true;
  }

  if (!hasOrphaned && !hasMissingRequired) {
    console.log(`✓ Preset is up-to-date (${presetName})`);
  }

  return false;
}

export function parseFile<T>(filePath: string, transform: (data: unknown) => T): T {
  const raw = fs.readFileSync(filePath, 'utf8');
  const data = JSON.parse(raw) as unknown;
  return transform(data);
}

export function detectPresetChanges(
  presetsDir: string,
  schemaFields: Map<string, FieldInfo>
): { valid: CompareResult } {
  if (!fs.existsSync(presetsDir) || !fs.statSync(presetsDir).isDirectory()) {
    throw new Error('Presets directory not found');
  }

  const files = fs.readdirSync(presetsDir).filter(f => f.endsWith('.json'));
  if (files.length === 0) {
    return {
      valid: {
        validFields: [],
        orphanedFields: [],
        missingRequiredFields: [],
        missingInheritedFields: [],
      },
    };
  }

  const first = path.join(presetsDir, files[0]);
  const presetData = parseFile(first, d => d) as Record<string, unknown>;
  const values = traversePreset(presetData);
  const compare = comparePresetToSchema(values, schemaFields);
  return { valid: compare };
}
