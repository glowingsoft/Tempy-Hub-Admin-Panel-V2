import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';
import { useParams } from 'src/routes/hooks';
import { PeepQuestionNewEditView } from 'src/sections/peep-questions/view/peep-question-new-edit-view';

// ----------------------------------------------------------------------

// Shared by `questions/new` and `questions/:id/edit`.
export default function Page() {
  const { id } = useParams();

  return (
    <>
      <Helmet>
        <title>{`${id ? 'Edit' : 'Add'} PEEP Question | Owner Dashboard - ${CONFIG.site.name}`}</title>
      </Helmet>
      <PeepQuestionNewEditView />
    </>
  );
}
