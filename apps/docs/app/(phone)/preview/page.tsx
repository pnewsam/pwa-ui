import { redirect } from "next/navigation";

/** The homepage was first published here. Browsers keep the #component part of the link. */
export default function PreviewPage() {
  redirect("/");
}
