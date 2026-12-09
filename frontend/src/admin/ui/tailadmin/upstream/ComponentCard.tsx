// Adapted from TailAdmin Free (MIT), revision 445ac9d6c6f67be9f12a0b7ae8c9532f6f8dc0d5. See backend/README.md, ticket #73.
interface ComponentCardProps {
  title: string;
  children: React.ReactNode;
  className?: string; // Additional custom classes for styling
  desc?: string; // Description text
  headerAction?: React.ReactNode; // Optional right-aligned header control
}

const ComponentCard: React.FC<ComponentCardProps> = ({
  title,
  children,
  className = "",
  desc = "",
  headerAction,
}) => {
  return (
    <div
      className={`ta-card rounded-2xl border border-[#eaecf0] bg-white ${className}`}
    >
      {/* Card Header */}
      <div className="ta-card-header px-6 py-5">
        <div>
          <h2 className="text-base font-semibold text-[#111b30]">
            {title}
          </h2>
          {desc && (
            <p className="mt-1 text-sm text-[#667085]">
              {desc}
            </p>
          )}
        </div>
        {headerAction && <div className="ta-card-action">{headerAction}</div>}
      </div>

      {/* Card Body */}
      <div className="p-4 border-t border-[#f2f4f7] sm:p-6">
        <div className="space-y-4">{children}</div>
      </div>
    </div>
  );
};

export default ComponentCard;
