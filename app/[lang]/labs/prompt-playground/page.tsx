import {
  ExperimentPage,
  experimentMetadata,
  type ExperimentProps,
} from "@/features/labs/components/experiment-page";
export function generateMetadata(props: ExperimentProps) {
  return experimentMetadata(props, "prompt-playground");
}
export default function Page(props: ExperimentProps) {
  return <ExperimentPage {...props} slug="prompt-playground" />;
}
