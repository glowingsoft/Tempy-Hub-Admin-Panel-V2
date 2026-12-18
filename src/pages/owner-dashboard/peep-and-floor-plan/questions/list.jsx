import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';
import { PeepQuestionsListView } from 'src/sections/peep-questions/view/peep-questions-list-view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title>PEEP Questions | Owner Dashboard - {CONFIG.site.name}</title>
      </Helmet>
      <PeepQuestionsListView />
    </>
  );
}
