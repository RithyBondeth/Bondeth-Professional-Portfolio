import { retrievePortfolioContext } from "@/features/labs/domain/rag-retrieval";
import { field, labRoute } from "@/features/labs/server/request";
export const POST = labRoute("rag", (body) => {
  const query = field(body.query, 300);
  return query ? retrievePortfolioContext(query) : null;
});
