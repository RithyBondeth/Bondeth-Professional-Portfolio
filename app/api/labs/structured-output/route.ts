import { extractStructuredContact } from "@/features/labs/domain/structured-output";
import { field, labRoute } from "@/features/labs/server/request";
export const POST = labRoute("structured", (body) => {
  const input = field(body.input, 2000);
  return input ? extractStructuredContact(input) : null;
});
