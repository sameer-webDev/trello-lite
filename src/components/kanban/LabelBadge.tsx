import { LabelColor } from '@/types/kanban';

interface LabelBadgeProps {
  color: LabelColor;
  size?: 'sm' | 'md';
}

const colorClasses: Record<LabelColor, string> = {
  red: 'bg-label-red',
  orange: 'bg-label-orange',
  yellow: 'bg-label-yellow',
  green: 'bg-label-green',
  blue: 'bg-label-blue',
  purple: 'bg-label-purple',
  pink: 'bg-label-pink',
};

export const LabelBadge = ({ color, size = 'sm' }: LabelBadgeProps) => {
  const sizeClasses = size === 'sm' ? 'h-2 w-8' : 'h-3 w-10';
  
  return (
    <span 
      className={`inline-block rounded-full ${colorClasses[color]} ${sizeClasses}`}
      aria-label={`${color} label`}
    />
  );
};

interface LabelSelectorProps {
  selectedLabels: LabelColor[];
  onToggle: (color: LabelColor) => void;
}

export const LabelSelector = ({ selectedLabels, onToggle }: LabelSelectorProps) => {
  const colors: LabelColor[] = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink'];

  return (
    <div className="flex flex-wrap gap-2">
      {colors.map((color) => (
        <button
          key={color}
          type="button"
          onClick={() => onToggle(color)}
          className={`h-8 w-12 rounded-md transition-all ${colorClasses[color]} ${
            selectedLabels.includes(color)
              ? 'ring-2 ring-foreground ring-offset-2 ring-offset-background'
              : 'opacity-60 hover:opacity-100'
          }`}
          aria-label={`Toggle ${color} label`}
          aria-pressed={selectedLabels.includes(color)}
        />
      ))}
    </div>
  );
};
