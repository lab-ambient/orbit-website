import type { Metadata } from "next";
import Story from "../Story";

export const metadata: Metadata = {
  title: "Our Story — ORBIT",
  description: "What we carry. A conversation about memory, a watch worth keeping and the beginnings of ORBIT.",
};

export default function Page() {
  return <Story />;
}
