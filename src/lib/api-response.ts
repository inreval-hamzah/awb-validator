import { NextResponse } from 'next/server';

// ============================================================================
// 1. TYPES & INTERFACES
// ============================================================================

export type JsonApiLink = string | {
  href: string;
  rel?: string;
  describedby?: string;
  title?: string;
  type?: string;
  hreflang?: string | string[];
  meta?: Record<string, unknown>;
} | null;

export interface JsonApiPaginationLinks {
  self?: JsonApiLink;
  related?: JsonApiLink;
  first?: JsonApiLink;
  last?: JsonApiLink;
  prev?: JsonApiLink;
  next?: JsonApiLink;
}

export interface JsonApiResourceIdentifier {
  type: string;
  id: string;
  meta?: Record<string, unknown>;
}

export interface JsonApiRelationship {
  links?: JsonApiPaginationLinks & Record<string, JsonApiLink>;
  data?: JsonApiResourceIdentifier | JsonApiResourceIdentifier[] | null;
  meta?: Record<string, unknown>;
}

export interface JsonApiResource {
  type: string;
  id: string;
  lid?: string;
  attributes?: Record<string, unknown>;
  relationships?: Record<string, JsonApiRelationship>;
  links?: {
    self?: JsonApiLink;
    [key: string]: JsonApiLink | undefined;
  };
  meta?: Record<string, unknown>;
}

export interface JsonApiErrorObject {
  id?: string;
  links?: {
    about?: JsonApiLink;
    type?: JsonApiLink;
  };
  status?: string;
  code?: string;
  title?: string;
  detail?: string;
  source?: {
    pointer?: string;
    parameter?: string;
    header?: string;
  };
  meta?: Record<string, unknown>;
}

export interface JsonApiSuccessParams {
  data?: JsonApiResource | JsonApiResource[] | null;
  included?: JsonApiResource[];
  links?: JsonApiPaginationLinks & Record<string, JsonApiLink>;
  meta?: Record<string, unknown>;  // meta untuk resource (bukan custom top-level)
  statusCode?: number;
  message?: string;
}

export interface JsonApiErrorParams {
  errors: JsonApiErrorObject[];
  statusCode?: number;
  message?: string;
}

// ============================================================================
// 2. CORE CLASS IMPLEMENTATION
// ============================================================================

export class JsonApiResponse {
  
  /**
   * Mengirimkan response sukses dengan format:
   * {
   *   code: number,
   *   success: boolean,
   *   message: string,
   *   timestamp: string,
   *   application: string,
   *   data?: ...,
   *   included?: ...,
   *   links?: ...,
   *   meta?: ...  // meta tambahan untuk resource (bukan custom)
   * }
   */
  static success({
    data,
    included,
    links,
    meta,
    statusCode = 200,
    message = 'OK'
  }: JsonApiSuccessParams): NextResponse {
    
    const customTopLevel = {
      code: statusCode,
      success: true,
      message: message,
      timestamp: this.getTimestamp(),
      application: process.env.APP_NAME || 'Inreval | AWB Validator v.0.0.1 alpha',
    };

    const payload: Record<string, unknown> = { ...customTopLevel };

    if (data !== undefined) payload.data = data;
    if (included && included.length > 0) payload.included = included;
    if (links) payload.links = links;
    if (meta) payload.meta = meta; // meta tambahan (misal untuk resource)

    return new NextResponse(JSON.stringify(payload), {
      status: statusCode,
      headers: {
        'Content-Type': 'application/vnd.api+json',
      },
    });
  }

  /**
   * Mengirimkan response error dengan format:
   * {
   *   code: number,
   *   success: false,
   *   message: string,
   *   timestamp: string,
   *   application: string,
   *   errors: [...]
   * }
   */
  static error({
    errors,
    statusCode = 500,
    message = 'Internal Server Error'
  }: JsonApiErrorParams): NextResponse {
    
    const customTopLevel = {
      code: statusCode,
      success: false,
      message: message,
      timestamp: this.getTimestamp(),
      application: process.env.APP_NAME || 'Inreval | AWB Validator v.0.0.1 alpha',
    };

    const payload: Record<string, unknown> = { ...customTopLevel, errors };

    return new NextResponse(JSON.stringify(payload), {
      status: statusCode,
      headers: {
        'Content-Type': 'application/vnd.api+json',
      },
    });
  }

  private static getTimestamp(): string {
    const now = new Date();
    const offset = 7; // WIB (UTC+7)
    const localTime = new Date(now.getTime() + offset * 60 * 60 * 1000);
    const year = localTime.getUTCFullYear();
    const month = String(localTime.getUTCMonth() + 1).padStart(2, "0");
    const day = String(localTime.getUTCDate()).padStart(2, "0");
    const hours = String(localTime.getUTCHours()).padStart(2, "0");
    const minutes = String(localTime.getUTCMinutes()).padStart(2, "0");
    const seconds = String(localTime.getUTCSeconds()).padStart(2, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}+07:00`;
  }
}