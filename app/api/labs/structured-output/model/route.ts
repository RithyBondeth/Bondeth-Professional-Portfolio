import { extractWithModel } from "@/features/labs/server/model-extraction";
import { comparisonModel, primaryModel } from "@/features/labs/server/provider";
import { field, labRoute } from "@/features/labs/server/request";
export const maxDuration = 30;
export const POST = labRoute(
  "model",
  (body, signal) => {
    const input = field(body.input, 2000);
    const model = body.compare === true ? comparisonModel() : primaryModel();
    return input && model
      ? extractWithModel(input, model, signal, body.repair !== false)
      : null;
  },
  true,
);
