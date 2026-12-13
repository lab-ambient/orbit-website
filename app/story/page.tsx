import type { Metadata } from "next";
import Story from "../Story";

export const metadata: Metadata = {
  title: "Our Story — ORBIT",
  description: "Why ORBIT is a modular wristband, and how a conversation about personal AI started it all.",
};

export default function Page() {
  return <Story />;
}
