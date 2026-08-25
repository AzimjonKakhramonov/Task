interface NarrowContainerProps {
  children: React.ReactNode;
  width?: 65 | 75;
  className?: string;
}

// Narrows content inside <Container> on large screens only (mobile/tablet stay full width) —
// used by text-heavy pages (FAQ, glossary, instructions, forms) so long lines stay readable.
const WIDTH_CLASS: Record<65 | 75, string> = {
  65: "lg:max-w-[65%]",
  75: "lg:max-w-[75%]",
};

const NarrowContainer = ({ children, width = 75, className = "" }: NarrowContainerProps) => {
  return <div className={`${WIDTH_CLASS[width]} mx-auto ${className}`.trim()}>{children}</div>;
};

export default NarrowContainer;
