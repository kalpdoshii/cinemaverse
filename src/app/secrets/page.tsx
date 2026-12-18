import { SecretsLedgerClient } from '@/components/secrets/SecretsLedgerClient';

export const metadata = {
  title: 'Secrets Ledger',
  description: 'Track fifteen hidden discoveries, secret chambers, and cosmic rewards across CINEMAVERSE.',
};

export default function SecretsPage() {
  return <SecretsLedgerClient />;
}
