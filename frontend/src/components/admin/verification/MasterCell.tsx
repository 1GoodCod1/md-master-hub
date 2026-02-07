interface MasterCellProps {
  master: any;
}

export default function MasterCell({ master }: MasterCellProps) {
  const name =
    master?.user?.firstName && master?.user?.lastName
      ? `${master.user.firstName} ${master.user.lastName}`
      : 'N/A';
  return <span className="text-sm text-foreground">{name}</span>;
}
