import { memo } from 'react';
import PropTypes from 'prop-types';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import { Iconify } from 'src/components/iconify';

export const GenericTableRowActions = memo(({ actions }) => (
    <Stack direction="row" alignItems="center" spacing={0.5}>
        {actions.map(
            ({
                key,
                icon,
                tooltip,
                color = 'default',
                onClick,
                hidden = false,
                loading = false,
                disabled = false,
                sx,
            }) =>
                !hidden && (
                    <Tooltip key={key} title={tooltip} placement="top" arrow>
                        {/* span keeps the tooltip working while the button is disabled */}
                        {/* A disabled button lets clicks through to the span: stop them reaching the row */}
                        <span onClick={disabled || loading ? (event) => event.stopPropagation() : undefined}>
                            <IconButton
                                color={color}
                                onClick={onClick}
                                disabled={disabled || loading}
                                aria-busy={loading || undefined}
                                sx={sx}
                            >
                                {loading ? (
                                    <CircularProgress size={20} color="inherit" />
                                ) : (
                                    <Iconify icon={icon} />
                                )}
                            </IconButton>
                        </span>
                    </Tooltip>
                )
        )}
    </Stack>
));

GenericTableRowActions.propTypes = {
    actions: PropTypes.arrayOf(
        PropTypes.shape({
            key: PropTypes.string.isRequired,
            icon: PropTypes.string.isRequired,
            tooltip: PropTypes.string.isRequired,
            color: PropTypes.string,
            onClick: PropTypes.func.isRequired,
            hidden: PropTypes.bool,
            loading: PropTypes.bool,
            disabled: PropTypes.bool,
            sx: PropTypes.object,
        })
    ).isRequired,
};

GenericTableRowActions.displayName = 'GenericTableRowActions';
