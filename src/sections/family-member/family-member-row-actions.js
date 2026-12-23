import { getFamilyMemberId } from './utils';

// ----------------------------------------------------------------------

/** Row actions shared by the Members list and the family group detail page. */
export function getFamilyMemberRowActions({
  row,
  router,
  detailPath,
  editPath,
  onDeactivate,
  onDelete,
}) {
  const memberId = getFamilyMemberId(row);
  const isActive = row.status === 'active';
  const isInactive = row.status === 'inactive';
  const canToggleAccess = isActive || isInactive;

  return [
    {
      key: 'view',
      icon: 'solar:eye-bold',
      tooltip: 'View details',
      onClick: () => router.push(detailPath),
    },
    {
      key: 'edit',
      icon: 'solar:pen-bold',
      tooltip: 'Edit relationship',
      hidden: !memberId,
      onClick: (event) => {
        event.stopPropagation();
        router.push(editPath);
      },
    },
    {
      key: 'deactivate',
      icon: isActive ? 'solar:user-block-bold' : 'solar:user-check-bold',
      tooltip: isActive ? 'Deactivate member' : 'Reactivate member',
      color: isActive ? 'warning' : 'success',
      hidden: !canToggleAccess,
      onClick: (event) => {
        event.stopPropagation();
        onDeactivate(row);
      },
    },
    {
      key: 'delete',
      icon: 'solar:trash-bin-trash-bold',
      tooltip: 'Remove member',
      color: 'error',
      onClick: (event) => {
        event.stopPropagation();
        onDelete(row);
      },
    },
  ];
}
