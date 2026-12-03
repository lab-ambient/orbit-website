import type { Metadata } from "next";
import Story from "../Story";

export const metadata: Metadata = {
  title: "Our Story — ORBIT",
  description: "Who is making ORBIT, and why.",
};

export default function Page() {
  return <Story />;
}
