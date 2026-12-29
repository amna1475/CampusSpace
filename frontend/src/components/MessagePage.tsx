import { Arcade } from "./Arcade";

interface MessagePageProps {
  title: string;
  text: string;
  children: React.ReactNode;
}

/** Shared layout for pages that only carry a message, such as 404 and errors. */
export function MessagePage({ title, text, children }: MessagePageProps) {
  return (
    <div className="container-page flex flex-col items-start py-section">
      <Arcade className="w-full max-w-sm text-sage" />
      <h1 className="mt-10 text-title">{title}</h1>
      <p className="mt-3 max-w-prose text-lg text-muted">{text}</p>
      <div className="mt-8">{children}</div>
    </div>
  );
}
