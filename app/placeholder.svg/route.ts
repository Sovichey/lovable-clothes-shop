/**
 * Dynamic placeholder generator – serves every /placeholder.svg?... request.
 * Supports ?width, ?height, ?text query parameters.
 */
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(
      request.url,
      process.env.NEXT_PUBLIC_BASE_URL || "http://localhost"
    );

    const width = Number(searchParams.get("width") ?? 400);
    const height = Number(searchParams.get("height") ?? 400);
    const text = decodeURIComponent(searchParams.get("text") ?? "");

    const fontSize = Math.min(width, height) / 10; // responsive text size
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
        <rect width="100%" height="100%" fill="#e5e7eb"/>
        <text x="50%" y="50%" dy=".35em"
          font-family="Arial, Helvetica, sans-serif"
          font-size="${fontSize}"
          fill="#6b7280"
          text-anchor="middle">
          ${text}
        </text>
      </svg>`;

    return new Response(svg, {
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("Error in /placeholder.svg route:", error);
    return new Response(
      `Error generating SVG: ${
        error instanceof Error ? error.message : String(error)
      }`,
      {
        status: 500,
        headers: { "Content-Type": "text/plain" },
      }
    );
  }
}
