import { NextRequest, NextResponse } from "next/server";
import nodeLogger from "@/lib/node-logger";

export async function GET(req: NextRequest) {
  const reqId = req.headers.get("x-request-id") || "unknown";
  nodeLogger.info("healthcheck", { reqId });
  return NextResponse.json({ ok: true, reqId });
}
