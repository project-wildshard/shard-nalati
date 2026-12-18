import { registeredJsonSchema } from '@wildshard/sdk/formatJsonSchema';

/** A registered JSON file's schema, by a name a switch picks (the candidate leg reads the lookup as maybe absent). */
export const namedSchema = (name: string): NonNullable<ReturnType<typeof registeredJsonSchema>> => {
  const schema = registeredJsonSchema(name);
  if (schema === undefined) throw new Error(`Unregistered named JSON: ${name}`);
  return schema;
};

/** A blob's schema option by name: `jsonSchema` when the name is registered, else none (the build has always named
 *  these files with whatever the lookup gave, and an unregistered name gave no schema). */
export const schemaOf = (name: string): { readonly jsonSchema?: NonNullable<ReturnType<typeof registeredJsonSchema>> } => {
  const schema = registeredJsonSchema(name);
  return schema === undefined ? {} : { jsonSchema: schema };
};
