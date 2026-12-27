import { useSuspenseQuery } from "@tanstack/react-query";
import { siteSettingsQuery } from "./queries";

export function useWhatsAppNumber() { return useSuspenseQuery(siteSettingsQuery()).data.whatsappNumber; }