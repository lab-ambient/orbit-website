import type { Metadata } from "next";
import Story from "../Story";

export const metadata: Metadata = {
  title: "Our Story — ORBIT",
  description: "How a conversation about personal AI took ORBIT from a question about memory to the wrist.",
};

export default function Page() {
  return <Story />;
}
