import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// 사진 저장소를 Neon Object Storage(S3 호환)로 바꾸면서 저장소 플러그인이 media 에 'prefix' 칸을 요구한다 (버킷 안 폴더 이름, 'media').
// IF NOT EXISTS: 2026-12-08 운영 DB 에는 개발 서버가 이미 같은 칸을 만들어 두었다 (그대로 두고 기록만 맞춘다).
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "blog"."media" ADD COLUMN IF NOT EXISTS "prefix" varchar DEFAULT 'media';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "blog"."media" DROP COLUMN IF EXISTS "prefix";`)
}
