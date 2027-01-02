import Link from "next/link";
import { ReactMarkdown } from "@/util/entry/components/ReactMarkdown";
import { PageContainer } from "@/util/layout/PageContainer";
import type { OogiriDocument } from "../_lib/document";

type DocumentPageProps = { document: OogiriDocument };

function renderDate(date: string) {
  return (
    <time dateTime={date.replaceAll("/", "-")}>
      {date.split("/").map(Number).join("/")}
    </time>
  );
}

export function DocumentPage({ document }: DocumentPageProps) {
  const { title, createdAt, updatedAt, body, canonical } = document;
  return (
    <PageContainer as="article" className="text-gray-900">
      <link rel="canonical" href={canonical} />
      <meta property="og:url" content={canonical} />
      <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
      <p className="mt-2 flex flex-wrap gap-x-4">
        <span>制定日　{renderDate(createdAt)}</span>
        <span>
          最終改定日　{updatedAt ? renderDate(updatedAt) : "なし（初版）"}
        </span>
      </p>
      <hr className="my-4 w-full border-gray-400" />
      <div className="[overflow-wrap:anywhere]">
        <ReactMarkdown mdBody={body} />
      </div>
      <Link
        href="/work/oogiri-doc"
        className="mt-4 inline-block font-semibold text-blue-600"
      >
        大喜利DOCの紹介に戻る
      </Link>
    </PageContainer>
  );
}
