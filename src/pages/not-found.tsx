import { Container, ButtonLink } from "../components/ui";
import { useI18n } from "../i18n";
import { usePageTitle } from "../page-title";

export default function NotFound() {
  const { t } = useI18n();
  usePageTitle(t.notFound.title);
  return (
    <Container className="py-32">
      <h1 className="display text-[40px] sm:text-[52px]">{t.notFound.title}</h1>
      <p className="mt-4 text-[17px] text-mute">{t.notFound.body}</p>
      <div className="mt-8">
        <ButtonLink href="/" variant="primary">
          {t.notFound.home}
        </ButtonLink>
      </div>
    </Container>
  );
}
