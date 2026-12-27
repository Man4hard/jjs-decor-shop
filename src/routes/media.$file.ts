import { createFileRoute } from "@tanstack/react-router";
import { imageResponse } from "@/lib/media.server";

export const Route = createFileRoute("/media/$file")({ server: { handlers: { GET: ({ params }) => imageResponse(params.file) } } });