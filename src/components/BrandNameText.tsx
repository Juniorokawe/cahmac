interface BrandNameTextProps {
  text: string;
}

const BRAND_MATCH_REGEX = /(CABINET HSEQ MANAGEMENT CONSULTING(?:\s+SUARL)?|CAHMAC)/gi;

export function BrandNameText({ text }: BrandNameTextProps) {
  const parts = text.split(BRAND_MATCH_REGEX);

  return (
    <>
      {parts.map((part, idx) => {
        if (
          /^(CABINET HSEQ MANAGEMENT CONSULTING(?:\s+SUARL)?|CAHMAC)$/i.test(part)
        ) {
          return (
            <span key={idx} className="uppercase italic">
              {part}
            </span>
          );
        }
        return <span key={idx}>{part}</span>;
      })}
    </>
  );
}
