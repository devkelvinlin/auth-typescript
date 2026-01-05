import AuthForm from "@/components/auth-form";

// type HomeProps = {
//   searchParams: { mode?: "login" | "signup" };
// };

// export default async function Home({ searchParams }: HomeProps) {
//   const formMode: "login" | "signup" = searchParams.mode ?? "login";
//   return <AuthForm mode={formMode} />;
// }

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ mode?: "login" | "signup" }>;
}) {
  const { mode } = await searchParams;
  const formMode: "login" | "signup" = mode ?? "login";
  return <AuthForm mode={formMode} />;
}
