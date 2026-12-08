import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";
import { FILES_PATH, STORAGE_BUCKET } from "./lib/objectStorage";

const nextConfig: NextConfig = {
  /* --------------------------------------------------------------------------
     이미지 최적화 비활성화
     public/images 의 파일을 이미 WebP 로 변환해 두었으므로(10.8MB → 1.9MB)
     Vercel 의 이미지 최적화(유료 변환)를 거치지 않고 원본을 그대로 서빙한다.
     next/image 는 그대로 쓰되 /_next/image 변환 요청이 발생하지 않는다.
     -------------------------------------------------------------------------- */
  images: {
    unoptimized: true,
  },

  /* --------------------------------------------------------------------------
     서버 액션 업로드 용량 — 기본 1MB 라 팝업/갤러리 이미지 업로드가 막힌다.
     lib/upload.ts 의 이미지 제한(8MB)에 여유를 더해 10MB 로 설정.
     -------------------------------------------------------------------------- */
  /* --------------------------------------------------------------------------
     업로드 사진 — 사이트 도메인 /files/… 를 Neon Object Storage 버킷으로 넘긴다 (lib/objectStorage.ts).
     버킷(싱가포르)에는 CDN 이 없어 직접 부르면 느리다 → 사이트 주소로 받고 Vercel CDN 이 캐시하게 한다.
     -------------------------------------------------------------------------- */
  async rewrites() {
    const endpoint = process.env.AWS_ENDPOINT_URL_S3;
    return endpoint ? [{ source: `${FILES_PATH}/:path*`, destination: `${endpoint}/${STORAGE_BUCKET}/:path*` }] : [];
  },
  async headers() {
    return [{ source: `${FILES_PATH}/:path*`, headers: [{ key: "Cache-Control", value: "public, max-age=86400, s-maxage=31536000" }] }];
  },

  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
    /* 루트 레이아웃이 여럿((main)·(payload)·(blog))이라, 어느 그룹에도 안 잡히는
       주소의 404 는 app/global-not-found.tsx 가 맡는다 */
    globalNotFound: true,
  },
};

export default withPayload(nextConfig);
