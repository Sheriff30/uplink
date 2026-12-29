'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';

import { addMonitor } from '@/actions/monitors';
import { useLanguage } from '@/lib/words-context';
import { ActionForm, Button, Dialog, Field, SelectField, SubmitButton } from '@/ui';

export function AddMonitor() {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      trigger={
        <Button size="lg">
          <Plus aria-hidden="true" />
          {t('mine.add')}
        </Button>
      }
      title={t('mine.add')}
    >
      <ActionForm
        action={async (state, form) => {
          const answer = await addMonitor(state, form);
          if (!answer.errors && !answer.problem) setIsOpen(false);
          return answer;
        }}
        className="flex flex-col gap-4"
      >
        <Field name="name" label={t('mine.name')} hint={t('mine.nameHint')} dir="auto" maxLength={60} required />
        <Field
          name="url"
          label={t('mine.url')}
          dir="ltr"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          placeholder="https://"
          required
        />
        <SelectField name="every" label={t('mine.every')} defaultValue="one">
          {['quarter', 'one', 'five'].map((each) => (
            <option key={each} value={each}>
              {t('pricing.every', { every: t(`every.${each}`) })}
            </option>
          ))}
        </SelectField>
        <SubmitButton size="lg">{t('mine.go')}</SubmitButton>
      </ActionForm>
    </Dialog>
  );
}
