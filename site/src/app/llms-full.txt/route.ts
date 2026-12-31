import { readLibraryFile } from "../_site/registry";

export const dynamic = "force-static";
export const GET = (): Response => new Response(readLibraryFile("llms-full.txt"), { headers: { "Content-Type": "text/plain; charset=utf-8", "Access-Control-Allow-Origin": "*" } });
