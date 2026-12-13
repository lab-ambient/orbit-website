import type { Metadata } from "next";
import Story from "../Story";

export const metadata: Metadata = {
  title: "Our Story — ORBIT",
  description: "Between conversations. How ORBIT began with a question about memory and everyday life.",
};

export default function Page() {
  return <Story />;
}
