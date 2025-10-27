import React from 'react';
import CheckIcon from '@mui/icons-material/Check';

export default function CopiedIcon({ duration = 3000 }) {
  const [show, setShow] = React.useState(true);
  React.useEffect(() => {
    const timer = setTimeout(() => setShow(false), duration);
    return () => clearTimeout(timer);
  }, [duration]);
  if (!show) return null;
  return <CheckIcon style={{ color: 'var(--accent-lime)' }} />;
}
