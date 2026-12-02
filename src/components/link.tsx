import type { ReactNode } from "react";
import { Link } from "react-router-dom";

type Props = {
  href: string;
  children: ReactNode;
  className?: string;
  title?: string;
  "aria-label"?: string;
  onClick?: () => void;
};

// One link for every destination: a page on this site, a section of the homepage
// ("#download"), or an outside address, which opens in a new tab.
export function SmartLink({ href, children, ...rest }: Props) {
  if (href.startsWith("#")) {
    return (
      <Link to={{ pathname: "/", hash: href }} {...rest}>
        {children}
      </Link>
    );
  }
  if (href.startsWith("/")) {
    return (
      <Link to={href} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} target="_blank" rel="noreferrer" {...rest}>
      {children}
    </a>
  );
}
