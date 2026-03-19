'use client';
import { Check, X } from 'lucide-react';
import { checkPassword } from '@/lib/auth/password';

interface Props {
  password: string;
}

export function PasswordStrengthMeter({ password }: Props) {
  if (!password) return null;
  const { score, label, color, checks } = checkPassword(password);

  const rules = [
    { key: 'length', label: 'At least 8 characters', met: checks.length },
    { key: 'uppercase', label: 'One uppercase letter', met: checks.uppercase },
    { key: 'lowercase', label: 'One lowercase letter', met: checks.lowercase },
    { key: 'number', label: 'One number', met: checks.number },
    { key: 'special', label: 'One special character (bonus)', met: checks.special },
  ];

  return (
    <div className="space-y-2 mt-1.5">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map(i => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i <= score - 1 ? color : 'bg-gray-200'}`}
          />
        ))}
      </div>
      <p className={`text-xs font-medium ${score >= 3 ? 'text-emerald-600' : score >= 2 ? 'text-amber-600' : 'text-red-500'}`}>
        {label}
      </p>
      <ul className="space-y-1">
        {rules.map(r => (
          <li key={r.key} className="flex items-center gap-1.5 text-xs">
            {r.met
              ? <Check className="h-3 w-3 text-emerald-500 shrink-0" />
              : <X className="h-3 w-3 text-gray-300 shrink-0" />}
            <span className={r.met ? 'text-gray-600' : 'text-gray-400'}>{r.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
