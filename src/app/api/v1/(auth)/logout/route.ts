import { NextResponse } from 'next/server';
import { JsonApiResponse } from '@/lib/api-response';

export async function POST() {
  try {
    // Mempersiapkan struktur response JSON:API sukses
    const response = JsonApiResponse.success({
      statusCode: 200,
      message: 'Session terminated successfully',
      data: null
    });

    // Menghapus cookie lewat manipulasi header set-cookie di NextResponse
    response.cookies.set('inreval_access_token', '', {
      path: '/',
      maxAge: 0,
      expires: new Date(0),
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax'
    });

    return response;
  } catch (error) {
    return JsonApiResponse.error({
      statusCode: 500,
      message: 'Gagal mengakhiri sesi',
      errors: [{ status: '500', code: 'LOGOUT_FAILED', title: 'Server Error', detail: error instanceof Error ? error.message : 'Unknown' }]
    });
  }
}
