import { localized } from '@/i18n/localize';
export const deliveryNotes = {
  door: localized({ hi: 'दरवाज़ा खटखटा दीजिए।', mr: 'दार ठोठावा.', en: 'Please knock on the door.' }),
  bell: localized({ hi: 'घंटी बजा दीजिए।', mr: 'घंटी वाजवा.', en: 'Please ring the bell.' }),
};
export type DeliveryNote = keyof typeof deliveryNotes;

// Only a practice choice can reach the order. Never retain or return free-form dictation.
export function matchNote(text: unknown): DeliveryNote | null {
  if (typeof text !== 'string') return null;
  for (const id of ['door', 'bell'] as const) {
    if (Object.values(deliveryNotes[id]).some(note => note.replace(/[.!।]+$/, '') === text.trim().replace(/[.!।]+$/, ''))) return id;
  }
  const words = text.normalize('NFD').replaceAll('़', '').trim().toLowerCase()
    .replace(/[.!।]+$/, '').replace(/^please,? /, '').replace(/\s+/g, ' ');
  if (/^(knock (on |at )?the door|दरवाजा खटखटा( दीजिए| दो|एँ)|दार ठोठावा|दरवाजा ठोठावा)$/.test(words)) return 'door';
  if (/^(ring the bell|घंटी बजा( दीजिए| दो|एँ)|घंटी वाजवा|बेल वाजवा)$/.test(words)) return 'bell';
  return null;
}
