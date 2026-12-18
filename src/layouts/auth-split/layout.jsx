import Alert from '@mui/material/Alert';

import { paths } from 'src/routes/paths';

import { useBoolean } from 'src/hooks/use-boolean';

import { CONFIG } from 'src/config-global';

import { Section } from './section';
import { Main, Content } from './main';
import { HeaderBase } from '../core/header-base';
import { LayoutSection } from '../core/layout-section';

// ----------------------------------------------------------------------

export function AuthSplitLayout({ sx, section, hideSection=false, children }) {
  const mobileNavOpen = useBoolean();

  const layoutQuery = 'md';

  return (
    <LayoutSection
      headerSection={
        /** **************************************
         * Header
         *************************************** */
        <HeaderBase
          disableElevation
          layoutQuery={layoutQuery}
          logoWidth={64}
          logoHeight={52}
          onOpenNav={mobileNavOpen.onTrue}
          slotsDisplay={{
            signIn: false,
            account: false,
            helpLink: false,
            settings: false,
            purchase: false,
            contacts: false,
            searchbar: false,
            workspaces: false,
            menuButton: false,
            localization: false,
            notifications: false,
          }}
          slots={{
            topArea: (
              <Alert severity="info" sx={{ display: 'none', borderRadius: 0 }}>
                This is an info Alert.
              </Alert>
            ),
          }}
          slotProps={{ container: { maxWidth: false } }}
          sx={{ position: { [layoutQuery]: 'fixed' } }}
        />
      }
      /** **************************************
       * Footer
       *************************************** */
      footerSection={null}
      /** **************************************
       * Style
       *************************************** */
      sx={{
        '--auth-viewport-scale': 1,
        zoom: 1,
        '@media (min-width: 900px)': {
          '--auth-viewport-scale': 0.8,
          zoom: 0.8,
        },
        '@media (min-width: 1600px)': {
          '--auth-viewport-scale': 0.92,
          zoom: 0.92,
        },
        ...sx,
      }}
      cssVars={{
        '--layout-auth-content-width': '460px',
      }}
    >
      <Main layoutQuery={layoutQuery}>
        {!hideSection && (
          <Section
            title={section?.title}
            layoutQuery={layoutQuery}
            imgUrl={section?.imgUrl}
            subtitle={section?.subtitle}
          />
        )}
        <Content layoutQuery={layoutQuery}>{children}</Content>
      </Main >
    </LayoutSection >
  );
}
