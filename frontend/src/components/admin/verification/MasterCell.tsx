interface MasterCellProps {
  master: any;
}

export default function MasterCell({ master }: MasterCellProps) {
  const name =
    master?.firstName && master?.lastName
      ? `${master.firstName} ${master.lastName}`
      : 'N/A';
  return <span className="text-sm text-foreground">{name}</span>;
}
