import type { Metadata } from "next";
import Story from "../Story";

export const metadata: Metadata = {
  title: "Our Story — ORBIT",
  description: "How a conversation about personal agents led to a worn watch, a set of drawings and an imagined day.",
};

export default function Page() {
  return <Story />;
}
