import { CircleCheck, TriangleAlert } from "lucide-react";

interface AlertProps {
  tone: "error" | "success";
  title?: string;
  children: React.ReactNode;
}

export function Alert({ tone, title, children }: AlertProps) {
  const isError = tone === "error";
  const Icon = isError ? TriangleAlert : CircleCheck;

  return (
    <div
      role={isError ? "alert" : "status"}
      className={`flex gap-3 rounded-control border px-4 py-3 text-[0.9375rem] ${
        isError ? "border-terracotta bg-terracotta-tint" : "border-sage bg-sage-tint"
      }`}
    >
      <Icon
        aria-hidden="true"
        className={`mt-0.5 size-5 shrink-0 ${isError ? "text-terracotta-deep" : "text-forest"}`}
      />
      <div className="min-w-0">
        {title && (
          <p className={`font-semibold ${isError ? "text-terracotta-deep" : "text-forest"}`}>
            {title}
          </p>
        )}
        {children}
      </div>
    </div>
  );
}
