import {
  FaChevronDown,
  FaChevronLeft,
  FaChevronRight,
  FaLocationCrosshairs,
  FaMagnifyingGlass,
  FaWandMagicSparkles,
} from 'react-icons/fa6';

interface IconProps {
  className?: string;
}

export function SearchIcon({ className }: IconProps) {
  return <FaMagnifyingGlass aria-hidden="true" className={className} />;
}

export function LocateIcon({ className }: IconProps) {
  return <FaLocationCrosshairs aria-hidden="true" className={className} />;
}

export function SparkleIcon({ className }: IconProps) {
  return <FaWandMagicSparkles aria-hidden="true" className={className} />;
}

export function ChevronLeftIcon({ className }: IconProps) {
  return <FaChevronLeft aria-hidden="true" className={className} />;
}

export function ChevronRightIcon({ className }: IconProps) {
  return <FaChevronRight aria-hidden="true" className={className} />;
}

export function ChevronDownIcon({ className }: IconProps) {
  return <FaChevronDown aria-hidden="true" className={className} />;
}
