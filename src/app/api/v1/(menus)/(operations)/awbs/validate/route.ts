import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { JsonApiResponse, JsonApiErrorObject } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    const awb = req.nextUrl.searchParams.get("awb");
    if (!awb) {
      const err: JsonApiErrorObject = { status: "400", title: "Bad Request", detail: "AWB Number required" };
      return JsonApiResponse.error({ errors: [err], statusCode: 400, message: "AWB Number required" });
    }

    const existingAwb = await prisma.awb.findUnique({
      where: { awbNumber: awb },
      select: { id: true }
    });

    return NextResponse.json({ exists: !!existingAwb }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ exists: false, error: String(error) }, { status: 500 });
  }
}
