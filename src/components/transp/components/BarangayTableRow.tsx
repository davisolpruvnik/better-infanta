import type { ReactNode } from 'react';

interface BarangayTableRowProps {
  index: number;
  barangay: string;
  totalPrecincts: number;
  isSelected: boolean;
  isHovered: boolean;
  onHover: (barangay: string | null) => void;
  onSelect: (barangay: string) => void;
  children: ReactNode;
}

/**
 * Shared barangay table row: hover/selection wiring plus the first three
 * columns. Extra columns arrive as children so each tab keeps its own cells.
 */
export default function BarangayTableRow({
  index,
  barangay,
  totalPrecincts,
  isSelected,
  isHovered,
  onHover,
  onSelect,
  children,
}: BarangayTableRowProps) {
  return (
    <tr
      onMouseEnter={() => onHover(barangay)}
      onMouseLeave={() => onHover(null)}
      onClick={() => onSelect(barangay)}
      className={`cursor-pointer transition-colors ${
        isSelected ? 'bg-emerald-50 text-sm' : isHovered ? 'bg-slate-50' : ''
      }`}
    >
      <td className="py-2.5 px-4 text-slate-400">{index + 1}</td>
      <td className="py-2.5 px-4 tracking-wide text-sm font-semibold text-fantas-900">{barangay}</td>
      <td className="py-2.5 px-4 tracking-wide text-sm font-axis-number-focus text-slate-600">
        {totalPrecincts}
      </td>
      {children}
    </tr>
  );
}
