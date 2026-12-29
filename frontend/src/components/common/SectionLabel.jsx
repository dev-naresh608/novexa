export default function SectionLabel({ children, className= "" }) {
    return (
      <p className={`text-[11px] font-semibold uppercase tracking-widest text-gray-500 mb-1 ${className}`}>
        {children}
      </p>
    );
  }