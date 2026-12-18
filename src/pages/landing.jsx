import { Helmet } from 'react-helmet-async';
import { LandingView } from 'src/sections/landing';

// ----------------------------------------------------------------------

const metadata = {
  title: 'Tempy Hub | Digital Sign-In, Rota and Family Portal for Care Homes',
  description:
    'Tempy Hub is modular care home software: digital sign-in, surveys, fire drills and PEEPs, staff rota, staff compliance and a family portal. Pick the modules you need. Now in beta.',
};

export default function Page() {
  return (
    <>
      <Helmet>
        <title>{metadata.title}</title>
        <meta name="description" content={metadata.description} />
      </Helmet>

      <LandingView />
    </>
  );
}
