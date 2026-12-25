import { readFileSync } from "node:fs";
import path from "node:path";
import frontMatter from "front-matter";
import { z } from "zod";

import { getUpdatedMetadata } from "@/util/metaTagInfo";

const documents = {
  terms: { file: "terms.md", name: "利用規約" },
  privacy: { file: "privacy.md", name: "プライバシーポリシー" },
};

const japanDate = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const dateSchema = z
  .string()
  .regex(/^(?!0000)\d{4}\/\d{2}\/\d{2}$/)
  .refine((date) => z.iso.date().safeParse(date.replaceAll("/", "-")).success, {
    message: "実在する日付を指定してください",
  })
  .refine((date) => date <= japanDate.format(new Date()), {
    message: "未来の日付は指定できません",
  });

const documentSchema = z
  .object({
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    createdAt: dateSchema,
    updatedAt: dateSchema.optional(),
    body: z.string().refine((body) => body.trim().length > 0),
  })
  .refine(({ createdAt, updatedAt }) => !updatedAt || updatedAt >= createdAt, {
    message: "改定日は制定日以降にしてください",
    path: ["updatedAt"],
  });

export type OogiriDocument = z.infer<typeof documentSchema> & {
  canonical: string;
};

export function loadDocument(key: keyof typeof documents) {
  const { file, name } = documents[key];
  const filePath = path.join(process.cwd(), "src/works/oogiri-doc", file);
  const urlPath = `/work/oogiri-doc/${key}`;

  try {
    const { attributes, body } = frontMatter<Record<string, unknown>>(
      readFileSync(filePath, "utf8"),
    );
    const document = documentSchema.parse({ ...attributes, body });
    const metadata = getUpdatedMetadata({
      path: urlPath,
      title: document.title,
      description: document.description,
      keywords: ["大喜利DOC", name],
      ogParam: { type: "website" },
    });

    // Next.js の trailingSlash で末尾に / が付くため、正本の URL は DocumentPage で出力する。
    const { url, ...openGraph } = metadata.openGraph ?? {};
    if (!url) throw new Error("正本の URL がありません");
    return {
      document: { ...document, canonical: url.toString() },
      metadata: { ...metadata, openGraph },
    };
  } catch (error) {
    throw new Error(`${filePath} の読み込みに失敗しました: ${error}`, {
      cause: error,
    });
  }
}
