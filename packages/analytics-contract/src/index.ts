export type PublicAnalyticsEvent =
  | { readonly type: "public_page_view"; readonly routeId: string }
  | { readonly type: "workspace_launch"; readonly sourceRouteId: string };

export const forbiddenAnalyticsKeys = [
  "account",
  "amount",
  "balance",
  "bic",
  "filename",
  "hash",
  "iban",
  "messageId",
  "party",
  "reference",
  "remittance",
  "xml"
] as const;

export function assertPublicEvent(event: PublicAnalyticsEvent): PublicAnalyticsEvent {
  const encoded = JSON.stringify(event).toLowerCase();
  for (const key of forbiddenAnalyticsKeys) {
    if (encoded.includes(`\"${key.toLowerCase()}\"`)) {
      throw new Error(`Forbidden analytics key: ${key}`);
    }
  }
  return event;
}
