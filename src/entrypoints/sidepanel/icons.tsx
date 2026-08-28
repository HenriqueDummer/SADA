import {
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
