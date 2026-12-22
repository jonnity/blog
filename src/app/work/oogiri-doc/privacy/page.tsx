import { DocumentPage } from "../_components/DocumentPage";
import { loadDocument } from "../_lib/document";

const { document, metadata } = loadDocument("privacy");
export { metadata };

export default function Page() {
  return <DocumentPage document={document} />;
}
