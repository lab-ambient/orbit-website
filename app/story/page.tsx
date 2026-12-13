import type { Metadata } from "next";
import Story from "../Story";

export const metadata: Metadata = {
  title: "Our Story — ORBIT",
  description: "Why a watch worth keeping changed the way we thought about personal agents.",
};

export default function Page() {
  return <Story />;
}
