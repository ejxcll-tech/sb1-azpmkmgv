export interface PasswordStrength {
  score: number;
  label: 'Too short' | 'Weak' | 'Fair' | 'Strong' | 'Very strong';
  color: string;
  checks: {
    length: boolean;
    uppercase: boolean;
    lowercase: boolean;
    number: boolean;
    special: boolean;
  };
}

export function checkPassword(password: string): PasswordStrength {
  const checks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  if (password.length < 8) {
    return { score: 0, label: 'Too short', color: 'bg-red-500', checks };
  }

  const passed = Object.values(checks).filter(Boolean).length;

  if (passed <= 2) return { score: 1, label: 'Weak', color: 'bg-red-400', checks };
  if (passed === 3) return { score: 2, label: 'Fair', color: 'bg-amber-400', checks };
  if (passed === 4) return { score: 3, label: 'Strong', color: 'bg-emerald-400', checks };
  return { score: 4, label: 'Very strong', color: 'bg-emerald-500', checks };
}

export function isPasswordValid(password: string): boolean {
  const { checks } = checkPassword(password);
  return checks.length && checks.uppercase && checks.lowercase && checks.number;
}
