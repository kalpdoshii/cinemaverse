import { getAllCharacters, getAllEvents, getAllFranchises } from '@/data/franchises';
import { WHAT_IF_TEMPLATES } from '@/data/whatif-templates';
import { WhatIfClient } from '@/components/whatif/WhatIfClient';

export const metadata = {
  title: 'What-If Machine',
  description: 'Synthesize speculative Fan Fiction / Hypothetical branches across nine cinematic universes.',
};

export default async function WhatIfPage({
  searchParams,
}: {
  searchParams: Promise<{ universe?: string }>;
}) {
  const { universe } = await searchParams;
  return (
    <WhatIfClient
      franchises={getAllFranchises()}
      characters={getAllCharacters()}
      events={getAllEvents()}
      templates={WHAT_IF_TEMPLATES}
      initialUniverse={universe}
    />
  );
}
