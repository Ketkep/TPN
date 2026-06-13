import { z } from "zod";

// A small field-descriptor system. A page's editable structure is described
// once with these specs; from that single source we render the admin form
// (components/admin/PageEditor) and build the zod schema used to validate
// submissions server-side. This keeps editors for every fixed page tractable.

export type FieldSpec =
  | { kind: "text"; name: string; label: string; optional?: boolean; help?: string }
  | { kind: "textarea"; name: string; label: string; optional?: boolean; help?: string }
  | { kind: "url"; name: string; label: string; optional?: boolean; help?: string }
  | { kind: "image"; name: string; label: string; optional?: boolean; help?: string }
  | { kind: "boolean"; name: string; label: string; help?: string }
  | { kind: "group"; name: string; label: string; fields: FieldSpec[] }
  | {
      kind: "repeater";
      name: string;
      label: string;
      itemLabel: string;
      fields: FieldSpec[];
    };

export interface SectionSpec {
  // Section key inside the page data object.
  name: string;
  label: string;
  // Whether this section supports show/hide on the public site.
  toggleable?: boolean;
  fields: FieldSpec[];
}

export interface PageSpec {
  key: string;
  label: string;
  sections: SectionSpec[];
}

// Build a zod schema for a list of fields.
function fieldSchema(field: FieldSpec): z.ZodTypeAny {
  switch (field.kind) {
    case "text":
    case "textarea": {
      const base = z.string();
      return field.optional ? base.optional().default("") : base.min(1, `${field.label} is verplicht.`);
    }
    case "url": {
      // Allow internal paths (/foo), anchors (#x), mailto and absolute URLs.
      const base = z.string();
      return field.optional ? base.optional().default("") : base.min(1, `${field.label} is verplicht.`);
    }
    case "image":
      // Stores a public URL string (from the media library) or empty.
      return z.string().optional().default("");
    case "boolean":
      return z.boolean().default(true);
    case "group":
      return z.object(buildShape(field.fields));
    case "repeater":
      return z.array(z.object(buildShape(field.fields))).default([]);
  }
}

function buildShape(fields: FieldSpec[]): z.ZodRawShape {
  const shape: z.ZodRawShape = {};
  for (const f of fields) shape[f.name] = fieldSchema(f);
  return shape;
}

export function buildSectionSchema(section: SectionSpec): z.ZodTypeAny {
  const shape = buildShape(section.fields);
  if (section.toggleable) shape["visible"] = z.boolean().default(true);
  return z.object(shape);
}

export function buildPageSchema(spec: PageSpec): z.ZodTypeAny {
  const shape: z.ZodRawShape = {};
  for (const section of spec.sections) {
    shape[section.name] = buildSectionSchema(section);
  }
  return z.object(shape);
}

// Standard SEO section shared by every page.
export const seoSection: SectionSpec = {
  name: "seo",
  label: "SEO",
  fields: [
    { kind: "text", name: "metaTitle", label: "Meta titel", optional: true },
    { kind: "textarea", name: "metaDescription", label: "Meta omschrijving", optional: true },
    { kind: "text", name: "ogTitle", label: "OG titel", optional: true },
    { kind: "textarea", name: "ogDescription", label: "OG omschrijving", optional: true },
    { kind: "image", name: "ogImage", label: "OG afbeelding", optional: true },
  ],
};
