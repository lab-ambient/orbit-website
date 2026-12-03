import type { Metadata } from "next";
import Studio from "../Studio";

export const metadata: Metadata = {
  title: "Build your ORBIT — Make it yours.",
  description: "Put an ORBIT together: its modules, what they are made of, and a band in the kind and colour you like.",
};

export default function Page() {
  return <Studio />;
}
