import { getArticles } from "../../lib/blog";
import { createLlmsTxt } from "../../lib/llms-txt";

export async function GET() {
  return new Response(createLlmsTxt(await getArticles()), {
    headers: {
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      "Content-Type": "text/plain; charset=utf-8"
    }
  });
}
