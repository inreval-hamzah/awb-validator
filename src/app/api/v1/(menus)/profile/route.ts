// src/app/api/v1/(menus)/profile/route.ts
import { NextRequest } from "next/server";
import { jwtVerify } from "jose";
import * as bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { profileSchema, securitySchema } from "@/app/(pages)/(menus)/profile/_types";
import { JsonApiResponse, JsonApiErrorObject, JsonApiResource } from "@/lib/api-response";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "super-secret-key-inreval-validator-2026"
);

async function authenticateOperator(req: NextRequest): Promise<string | null> {
  const accessToken = req.cookies.get("inreval_access_token")?.value;
  if (!accessToken) return null;
  try {
    const { payload } = await jwtVerify(accessToken, JWT_SECRET);
    return (payload.userId as string) || null;
  } catch {
    return null;
  }
}

async function buildUserResource(userId: string): Promise<JsonApiResource | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { warehouse: true },
  });
  if (!user) return null;

  const resource: JsonApiResource = {
    type: "users",
    id: user.id,
    attributes: {
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    },
    links: {
      self: `/api/v1/profile`,
    },
  };

  if (user.warehouse) {
    resource.relationships = {
      warehouse: {
        data: { type: "warehouses", id: user.warehouse.id },
        links: {
          related: `/api/v1/warehouses/${user.warehouse.id}`,
        },
      },
    };
    resource.meta = {
      warehouseCode: user.warehouse.code,
      warehouseName: user.warehouse.name,
      warehouseTimezone: user.warehouse.timezone,
    };
  }

  return resource;
}

export async function GET(req: NextRequest) {
  try {
    const userId = await authenticateOperator(req);
    if (!userId) {
      const error: JsonApiErrorObject = {
        status: "401",
        title: "Unauthorized",
        detail: "Authentication token is missing or invalid.",
        code: "UNAUTHORIZED",
      };
      return JsonApiResponse.error({ errors: [error], statusCode: 401, message: "Unauthorized" });
    }

    const resource = await buildUserResource(userId);
    if (!resource) {
      const error: JsonApiErrorObject = {
        status: "404",
        title: "Not Found",
        detail: "User profile not found.",
        code: "USER_NOT_FOUND",
      };
      return JsonApiResponse.error({ errors: [error], statusCode: 404, message: "Not Found" });
    }

    return JsonApiResponse.success({
      data: resource,
      statusCode: 200,
      message: "Profile retrieved successfully",
    });
  } catch (error) {
    console.error("Profile GET Error:", error);
    const errObj: JsonApiErrorObject = {
      status: "500",
      title: "Internal Server Error",
      detail: error instanceof Error ? error.message : "An unexpected error occurred.",
      code: "INTERNAL_ERROR",
    };
    return JsonApiResponse.error({ errors: [errObj], statusCode: 500, message: "Internal Server Error" });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const userId = await authenticateOperator(req);
    if (!userId) {
      const error: JsonApiErrorObject = {
        status: "401",
        title: "Unauthorized",
        detail: "Authentication token is missing or invalid.",
        code: "UNAUTHORIZED",
      };
      return JsonApiResponse.error({ errors: [error], statusCode: 401, message: "Unauthorized" });
    }

    const body = await req.json();
    const isSecurityRotation = "currentPassword" in body;

    if (isSecurityRotation) {
      // Update password
      const validation = securitySchema.safeParse(body);
      if (!validation.success) {
        const firstIssue = validation.error.issues[0];
        const fieldPath = String(firstIssue.path[0]);
        const error: JsonApiErrorObject = {
          status: "400",
          title: "Validation Error",
          detail: firstIssue.message,
          code: "VALIDATION_ERROR",
          source: { pointer: `/${fieldPath}` },
        };
        return JsonApiResponse.error({ errors: [error], statusCode: 400, message: "Bad Request" });
      }

      const { currentPassword, newPassword } = validation.data;

      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        const error: JsonApiErrorObject = {
          status: "404",
          title: "Not Found",
          detail: "User not found.",
          code: "USER_NOT_FOUND",
        };
        return JsonApiResponse.error({ errors: [error], statusCode: 404, message: "Not Found" });
      }

      const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!isMatch) {
        const error: JsonApiErrorObject = {
          status: "400",
          title: "Invalid Credentials",
          detail: "Current password is incorrect.",
          code: "INVALID_PASSWORD",
        };
        return JsonApiResponse.error({ errors: [error], statusCode: 400, message: "Bad Request" });
      }

      const newPasswordHash = await bcrypt.hash(newPassword, 12);
      await prisma.user.update({
        where: { id: userId },
        data: { passwordHash: newPasswordHash },
      });

      return JsonApiResponse.success({
        meta: { message: "Password updated successfully." },
        statusCode: 200,
        message: "Password updated successfully",
      });
    } else {
      // Update profile (name & email)
      const validation = profileSchema.safeParse(body);
      if (!validation.success) {
        const firstIssue = validation.error.issues[0];
        const fieldPath = String(firstIssue.path[0]);
        const error: JsonApiErrorObject = {
          status: "400",
          title: "Validation Error",
          detail: firstIssue.message,
          code: "VALIDATION_ERROR",
          source: { pointer: `/${fieldPath}` },
        };
        return JsonApiResponse.error({ errors: [error], statusCode: 400, message: "Bad Request" });
      }

      const { name, email } = validation.data;

      const emailConflict = await prisma.user.findFirst({
        where: {
          email,
          NOT: { id: userId },
        },
      });
      if (emailConflict) {
        const error: JsonApiErrorObject = {
          status: "409",
          title: "Conflict",
          detail: "Email already used by another user.",
          code: "EMAIL_CONFLICT",
        };
        return JsonApiResponse.error({ errors: [error], statusCode: 409, message: "Conflict" });
      }

      await prisma.user.update({
        where: { id: userId },
        data: { name, email },
      });

      const updatedResource = await buildUserResource(userId);
      return JsonApiResponse.success({
        data: updatedResource || undefined,
        meta: { message: "Profile updated successfully." },
        statusCode: 200,
        message: "Profile updated successfully",
      });
    }
  } catch (error) {
    console.error("Profile PUT Error:", error);
    const errObj: JsonApiErrorObject = {
      status: "500",
      title: "Internal Server Error",
      detail: error instanceof Error ? error.message : "An unexpected error occurred.",
      code: "INTERNAL_ERROR",
    };
    return JsonApiResponse.error({ errors: [errObj], statusCode: 500, message: "Internal Server Error" });
  }
}