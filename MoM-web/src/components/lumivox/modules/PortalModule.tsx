import { Link } from 'react-router-dom';
import { useLang } from '../../../i18n';

type PortalModuleProps = {
  label: string;
  route: string;
  variant?: 'primary' | 'secondary';
};

export function PortalModule({ label, route, variant = 'primary' }: PortalModuleProps) {
  const { t } = useLang();
  const className =
    variant === 'secondary' ? 'lumivox-website lumivox-portal-secondary' : 'lumivox-portal';

  return (
    <Link className={className} to={route}>
      <span>{t(label)}</span>
      <span className="lumivox-portal-arrow" aria-hidden="true">
        →
      </span>
    </Link>
  );
}
