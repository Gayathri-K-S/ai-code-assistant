import { LucideIcon } from 'lucide-react';

interface FeatureButtonProps {
  id: string;
  icon: LucideIcon;
  label: string;
  color: string;
  isActive: boolean;
  onClick: () => void;
}

export const FeatureButton = ({ icon: Icon, label, color, isActive, onClick }: FeatureButtonProps) => {
  return (
    <button
      onClick={onClick}
      className={`p-6 rounded-xl border-2 transition-all duration-300 ${
        isActive
          ? `${color} border-foreground shadow-lg shadow-primary/20 scale-105`
          : 'bg-glass-bg border-glass-border hover:border-primary/50 hover:shadow-md'
      }`}
    >
      <Icon className="w-8 h-8 mx-auto mb-2 text-foreground" />
      <p className="text-foreground font-semibold text-sm">{label}</p>
    </button>
  );
};
