import { Highlights, ProjectList } from "@/components/sections/catalog";

export const metadata = { title: "Projects" };

export default function Page() {
  return <><Highlights standalone /><ProjectList standalone /></>;
}
