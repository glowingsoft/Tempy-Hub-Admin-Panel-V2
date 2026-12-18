import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';
import { EvidenceRequestsListView } from 'src/sections/active-sections/training/view/evidence-requests-list-view';

const metadata = { title: `Training Evidence | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title>{metadata.title}</title>
      </Helmet>

      <EvidenceRequestsListView />
    </>
  );
}
