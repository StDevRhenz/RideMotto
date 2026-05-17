import type { CSSProperties, FC, ReactNode } from "react";

type LoadingVariant = "page" | "section" | "inline" | "button" | "table";
type LoadingSize = "sm" | "md" | "lg";

interface LoadingProps {
  isLoading?: boolean;
  children?: ReactNode;
  message?: string;
  variant?: LoadingVariant;
  size?: LoadingSize;
  colSpan?: number;
  minHeight?: CSSProperties["minHeight"];
  className?: string;
  style?: CSSProperties;
}

const sizeClass: Record<LoadingSize, string> = {
  sm: "rm-loading--sm",
  md: "rm-loading--md",
  lg: "rm-loading--lg",
};

const Loading: FC<LoadingProps> = ({
  isLoading = true,
  children = null,
  message = "Loading...",
  variant = "section",
  size = "md",
  colSpan = 1,
  minHeight,
  className = "",
  style,
}) => {
  if (!isLoading) return <>{children}</>;

  const content = (
    <div
      className={`rm-loading rm-loading--${variant} ${sizeClass[size]} ${className}`.trim()}
      role="status"
      aria-live="polite"
      style={{ minHeight, ...style }}
    >
      <span className="rm-loading__spinner" aria-hidden="true" />
      {message && <span className="rm-loading__message">{message}</span>}
    </div>
  );

  if (variant === "table") {
    return (
      <tr>
        <td colSpan={colSpan} className="rm-loading-table-cell">
          {content}
        </td>
      </tr>
    );
  }

  return content;
};

export default Loading;
