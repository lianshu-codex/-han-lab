export type PortfolioAttachment = {
  href: string;
  label: string;
};

export type PortfolioWork = {
  title: string;
  description: string;
  href?: string;
  tag: string;
  download?: string;
  downloadLabel?: string;
  attachments?: PortfolioAttachment[];
  thumbnail?: string;
  meta?: string;
  source?: string;
  featured?: boolean;
  previewLabel?: string;
};
