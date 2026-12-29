export const AuthHeading = ({ title, text }: { title: string; text: string }) => (
  <div className="flex flex-col gap-1">
    <h1 className="font-display text-3xl font-semibold text-balance text-fg">{title}</h1>
    <p className="text-md text-fg-muted">{text}</p>
  </div>
);

/** What a sign-in form needs to bring people back to where they were. */
export const HiddenFields = ({ lang, next }: { lang: string; next?: string }) => (
  <>
    <input type="hidden" name="lang" value={lang} />
    {next && <input type="hidden" name="next" value={next} />}
  </>
);
