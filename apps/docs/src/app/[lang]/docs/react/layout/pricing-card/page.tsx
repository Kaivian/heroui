import {redirect} from "next/navigation";

export default async function Page({params}: {params: Promise<{lang: string}>}) {
  const {lang} = await params;

  redirect(`/${lang}/docs/react/components/pricing-card`);
}
