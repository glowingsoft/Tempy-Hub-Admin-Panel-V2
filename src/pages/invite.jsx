import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { JwtInviteAcceptView } from 'src/sections/auth/jwt';

// ----------------------------------------------------------------------

const metadata = { title: `Accept Invitation - ${CONFIG.site.name}` };
const visitorMetadata = { title: `Accept Visitor Invitation - ${CONFIG.site.name}` };

export default function Page({ variant = 'organization' }) {
  const title = variant === 'visitor' ? visitorMetadata.title : metadata.title;

  return (
    <>
      <Helmet>
        <title> {title}</title>
      </Helmet>

      <JwtInviteAcceptView variant={variant} />
    </>
  );
}
