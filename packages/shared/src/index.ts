import { z } from "zod";

export const genesysRegionSchema = z.object({
  name: z.string(),
  apiHost: z.string().url(),
  appsDomain: z.string()
});

export type GenesysRegion = z.infer<typeof genesysRegionSchema>;

export const credentialMetadataSchema = z.object({
  id: z.string(),
  clientId: z.string(),
  label: z.string(),
  createdAt: z.string(),
  rotatedAt: z.string().nullable()
});

export type CredentialMetadata = z.infer<typeof credentialMetadataSchema>;

export const auditLogEntrySchema = z.object({
  id: z.string(),
  actor: z.string(),
  action: z.string(),
  resourceType: z.string(),
  resourceId: z.string().nullable(),
  diff: z.record(z.any()),
  createdAt: z.string()
});

export type AuditLogEntry = z.infer<typeof auditLogEntrySchema>;

export const templateRequestSchema = z.object({
  id: z.string(),
  name: z.string(),
  method: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE"]),
  url: z.string(),
  headers: z.record(z.string()).optional(),
  body: z.unknown().optional(),
  metadata: z.object({
    score: z.number(),
    canonicalKey: z.string(),
    removedDuplicates: z.array(z.string()).default([]),
    originalSource: z.enum(["postman", "json", "manual"]).default("manual")
  })
});

export type TemplateRequest = z.infer<typeof templateRequestSchema>;

export const templatePrefetchSchema = z.object({
  id: z.string(),
  name: z.string(),
  method: z.enum(["GET"]),
  url: z.string(),
  targetCollection: z.string(),
  resultPath: z.string().default("data"),
  idField: z.string().default("id")
});

export type TemplatePrefetch = z.infer<typeof templatePrefetchSchema>;

export const executionPlanSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  prefetch: z.array(templatePrefetchSchema),
  requests: z.array(templateRequestSchema),
  runAcrossAllIds: z.boolean().default(false)
});

export type ExecutionPlan = z.infer<typeof executionPlanSchema>;

export const templateIngestionResultSchema = z.object({
  plan: executionPlanSchema,
  duplicates: z.array(z.object({
    canonicalKey: z.string(),
    keptRequestId: z.string(),
    removedRequestIds: z.array(z.string())
  }))
});

export type TemplateIngestionResult = z.infer<typeof templateIngestionResultSchema>;

export const repairSuggestionSchema = z.object({
  suggestionId: z.string(),
  requestId: z.string(),
  originalBody: z.unknown().optional(),
  suggestedBody: z.unknown(),
  rationale: z.string()
});

export type RepairSuggestion = z.infer<typeof repairSuggestionSchema>;

export const websocketEventSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("template-execution-progress"),
    planId: z.string(),
    requestId: z.string(),
    status: z.enum(["pending", "running", "success", "error"]),
    payload: z.record(z.any()).optional()
  }),
  z.object({
    type: z.literal("audit-log"),
    entry: auditLogEntrySchema
  })
]);

export type WebsocketEvent = z.infer<typeof websocketEventSchema>;

export const dedupeExplanation = `Duplicate scripts are grouped by canonical key consisting of method, path (hostless), top-level body keys, and header keys. Each candidate receives a power score where POST/PATCH requests earn weight 3, PUT 2.5, DELETE 1.5, and GET 1. The final score multiplies the method weight by log1p of body bytes, adds 0.5 per top-level body key, 0.2 per header, and a name bonus when descriptive metadata exists. The highest scoring script is retained while peers are archived but still reviewable.`;

export type RolePermission = {
  domain: string;
  entityName: string;
  permission: string;
};

export type RoleTemplatePreview = {
  roleName: string;
  existingRoleId?: string;
  addPermissions: string[];
  removePermissions: string[];
  isBaseRole: boolean;
};

export type SignupLinkRecord = {
  enabled: boolean;
  link?: string;
  updatedAt: string;
};

export const mockRegionList: GenesysRegion[] = [
  {
    name: "US East",
    apiHost: "https://api.mypurecloud.com",
    appsDomain: "mypurecloud.com"
  },
  {
    name: "US West 2",
    apiHost: "https://api.usw2.pure.cloud",
    appsDomain: "usw2.pure.cloud"
  },
  {
    name: "EU West",
    apiHost: "https://api.euw2.pure.cloud",
    appsDomain: "euw2.pure.cloud"
  }
];

export const websocketEventTypes = websocketEventSchema.options.map((opt) => opt.shape.type.value);

