import { getFullAgentContent } from "../../lib/agent-content";

export async function GET() {
  return new Response(await getFullAgentContent(), {
    headers: {
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      "Content-Type": "text/plain; charset=utf-8"
    }
  });
}
