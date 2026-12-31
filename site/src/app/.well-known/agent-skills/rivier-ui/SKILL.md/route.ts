import { skill } from "../../../../_site/skill";

export const dynamic = "force-static";
export const GET = (): Response => new Response(skill(), { headers: { "Content-Type": "text/markdown; charset=utf-8", "Access-Control-Allow-Origin": "*" } });
