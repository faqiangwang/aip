export class SchemaValidationError extends Error {
  constructor(message, path) {
    super(`${path}: ${message}`);
    this.name = "SchemaValidationError";
    this.path = path;
  }
}

export function createSchemaValidator(schemaRegistry) {
  function resolveRef(ref) {
    const [schemaPath, pointer = ""] = ref.split("#");
    const schema = schemaRegistry[schemaPath];

    if (!schema) {
      throw new Error(`Unknown schema ref: ${ref}`);
    }

    if (!pointer) {
      return schema;
    }

    const parts = pointer
      .replace(/^\//, "")
      .split("/")
      .filter(Boolean)
      .map((part) => part.replaceAll("~1", "/").replaceAll("~0", "~"));

    return parts.reduce((current, part) => current?.[part], schema);
  }

  function typeMatches(value, type) {
    if (Array.isArray(type)) {
      return type.some((candidate) => typeMatches(value, candidate));
    }

    if (type === "array") {
      return Array.isArray(value);
    }

    if (type === "object") {
      return value !== null && typeof value === "object" && !Array.isArray(value);
    }

    if (type === "integer") {
      return Number.isInteger(value);
    }

    if (type === "number") {
      return typeof value === "number" && Number.isFinite(value);
    }

    if (type === "null") {
      return value === null;
    }

    return typeof value === type;
  }

  function validate(value, schema, path = "$") {
    if (schema === true) {
      return true;
    }

    if (schema?.$ref) {
      return validate(value, resolveRef(schema.$ref), path);
    }

    if (schema?.const !== undefined && value !== schema.const) {
      throw new SchemaValidationError(`expected const ${JSON.stringify(schema.const)}`, path);
    }

    if (schema?.enum && !schema.enum.includes(value)) {
      throw new SchemaValidationError(`expected one of ${schema.enum.join(", ")}`, path);
    }

    if (schema?.type && !typeMatches(value, schema.type)) {
      throw new SchemaValidationError(`expected type ${JSON.stringify(schema.type)}`, path);
    }

    if (typeof value === "string") {
      if (schema.minLength !== undefined && value.length < schema.minLength) {
        throw new SchemaValidationError(`expected minLength ${schema.minLength}`, path);
      }

      if (schema.pattern) {
        const regex = new RegExp(schema.pattern);
        if (!regex.test(value)) {
          throw new SchemaValidationError(`expected pattern ${schema.pattern}`, path);
        }
      }
    }

    if (typeof value === "number") {
      if (schema.minimum !== undefined && value < schema.minimum) {
        throw new SchemaValidationError(`expected minimum ${schema.minimum}`, path);
      }

      if (schema.maximum !== undefined && value > schema.maximum) {
        throw new SchemaValidationError(`expected maximum ${schema.maximum}`, path);
      }
    }

    if (Array.isArray(value)) {
      if (schema.minItems !== undefined && value.length < schema.minItems) {
        throw new SchemaValidationError(`expected minItems ${schema.minItems}`, path);
      }

      if (schema.uniqueItems) {
        const serialized = value.map((item) => JSON.stringify(item));
        if (new Set(serialized).size !== serialized.length) {
          throw new SchemaValidationError("expected uniqueItems", path);
        }
      }

      if (schema.items) {
        value.forEach((item, index) => validate(item, schema.items, `${path}[${index}]`));
      }
    }

    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      for (const requiredKey of schema.required || []) {
        if (!(requiredKey in value)) {
          throw new SchemaValidationError(`missing required property ${requiredKey}`, path);
        }
      }

      const properties = schema.properties || {};

      for (const [key, childValue] of Object.entries(value)) {
        if (properties[key]) {
          validate(childValue, properties[key], `${path}.${key}`);
        } else if (schema.additionalProperties === false) {
          throw new SchemaValidationError(`unexpected property ${key}`, path);
        } else if (schema.additionalProperties && typeof schema.additionalProperties === "object") {
          validate(childValue, schema.additionalProperties, `${path}.${key}`);
        }
      }
    }

    return true;
  }

  return {
    validate
  };
}
