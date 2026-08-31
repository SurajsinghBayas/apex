import type { Metadata } from 'next';
import { OnboardingWizard } from '@/components/onboarding/OnboardingWizard';

export const metadata: Metadata = {
  title: 'Get Started — Apex',
  description: 'Set up your first project and agents in under 90 seconds',
};

// Onboarding page — renders with its own full-screen layout (no sidebar).
// The OnboardingWizard itself provides the full-page shell.
export default function OnboardingPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'hsl(240, 5%, 4%)' }}>
      <OnboardingWizard />
    </div>
  );
}
