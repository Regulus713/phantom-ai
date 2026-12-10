const FEATURES = [
  {
    title: "AI Architecture Generation",
    description:
      "AI-generated system architectures from plain English.",
  },
  {
    title: "Real-time Collaboration",
    description: "A shared design canvas your whole team edits live.",
  },
  {
    title: "Instant Spec Generation",
    description: "Generate and export Markdown specs from the canvas.",
  },
];

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-1/2 shrink-0 flex-col border-r border-surface-border bg-surface px-16 py-12 lg:flex">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-brand" />
          <p className="text-lg font-semibold text-copy-primary">Phantom AI</p>
        </div>
        <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center gap-12">
          <div className="flex flex-col gap-5">
            <h1 className="text-4xl leading-tight font-semibold tracking-tight text-copy-primary">
              Design systems together, in real time.
            </h1>
            <p className="text-lg leading-relaxed text-copy-muted">
              Describe your architecture in plain English and refine it on a
              shared canvas with your team.
            </p>
          </div>
          <ul className="flex flex-col gap-7">
            {FEATURES.map((feature) => (
              <li key={feature.title} className="flex flex-col gap-1.5">
                <p className="text-lg font-medium text-copy-primary">
                  {feature.title}
                </p>
                <p className="text-base text-copy-muted">
                  {feature.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-copy-faint">
          © 2026 Phantom AI. All rights reserved.
        </p>
      </aside>
      <main className="flex flex-1 items-center justify-center p-6">
        {children}
      </main>
    </div>
  );
}
