import { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import { prisma } from '@/lib/prisma';
import { JsonApiResponse, JsonApiResource } from '@/lib/api-response';

export async function GET(request: NextRequest) {
  try {
    // 1. Ambil token akses aktif dari cookie browser
    const token = request.cookies.get('inreval_access_token')?.value;

    if (!token) {
      return JsonApiResponse.error({
        statusCode: 401,
        message: 'Sesi Tidak Valid',
        errors: [{
          status: '401',
          code: 'AUTH_REQUIRED',
          title: 'Unauthorized Access',
          detail: 'Token otentikasi tidak ditemukan. Silakan masuk kembali.'
        }]
      });
    }

    // 2. Dekripsi dan Validasi Tanda Tangan JWT menggunakan jose
    let userId: string;
    try {
      const secretKey = new TextEncoder().encode(
        process.env.JWT_SECRET || 'fallback-secret-key-123'
      );
      
      const { payload } = await jwtVerify(token, secretKey);
      
      // Ambil ID user dari sub (subject) atau payload properti kustom Anda
      userId = (payload.sub || payload.userId) as string;
      
      if (!userId) {
        throw new Error('Payload token tidak memiliki identitas user id');
      }
    } catch (jwtError) {
      return JsonApiResponse.error({
        statusCode: 401,
        message: 'Token Kedaluwarsa atau Rusak',
        errors: [{
          status: '401',
          code: 'INVALID_TOKEN',
          title: 'Authentication Failed',
          detail: 'Sesi enkripsi token tidak valid, kedaluwarsa, atau telah dimodifikasi.'
        }]
      });
    }

    // 3. Tarik data pengguna riil sesuai relasi di database via Prisma
    const dbUser = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        warehouse: true
      }
    });

    if (!dbUser) {
      return JsonApiResponse.error({
        statusCode: 404,
        message: 'Pengguna Tidak Ditemukan',
        errors: [{
          status: '404',
          code: 'USER_NOT_FOUND',
          title: 'Resource Missing',
          detail: 'Entitas data pengguna tidak terdaftar di dalam sistem basis data.'
        }]
      });
    }

    // 4. Susun struktur Sumber Daya Utama (Primary Data) JSON:API
    const primaryData: JsonApiResource = {
      type: 'users',
      id: dbUser.id,
      attributes: {
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role, // Memuat Enum UserRole bawaan Prisma (SUPER_ADMIN, ADMIN, DISPATCHER)
        created_at: dbUser.createdAt.toISOString()
      },
      relationships: {
        warehouse: {
          data: dbUser.warehouse ? { type: 'warehouses', id: dbUser.warehouse.id } : null
        }
      },
      links: {
        self: `/api/v1/users/${dbUser.id}`
      }
    };

    // 5. Susun struktur Compound Document untuk data Warehouse yang terelasi
    const includedResources: JsonApiResource[] = [];
    if (dbUser.warehouse) {
      includedResources.push({
        type: 'warehouses',
        id: dbUser.warehouse.id,
        attributes: {
          code: dbUser.warehouse.code,     // Contoh hasil seeder: "WH-JKT-001"
          name: dbUser.warehouse.name,     // Contoh hasil seeder: "Gudang Utama Jakarta"
          address: dbUser.warehouse.address,
          timezone: dbUser.warehouse.timezone
        },
        links: {
          self: `/api/v1/warehouses/${dbUser.warehouse.id}`
        }
      });
    }

    // 6. Kembalikan paket response sukses
    return JsonApiResponse.success({
      statusCode: 200,
      message: 'Profil pengguna berhasil dimuat dari database',
      data: primaryData,
      included: includedResources.length > 0 ? includedResources : undefined
    });

  } catch (error) {
    return JsonApiResponse.error({
      statusCode: 500,
      message: 'Terjadi kegagalan sistem internal pada server',
      errors: [{
        status: '500',
        code: 'ERR_INTERNAL_SERVER',
        title: 'Internal Server Error',
        detail: error instanceof Error ? error.message : 'Unknown system error occurred'
      }]
    });
  }
}
