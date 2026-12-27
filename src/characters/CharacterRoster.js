/** Eight extensible character slots. Only the known short label Mytho is populated as canon. */
export const CHARACTER_SLOTS = Object.freeze([
  { id: 'CHAR-MYTHO', displayName: 'Mytho', canonicalIdentityKnown: true },
  ...Array.from({ length: 7 }, (_, index) => ({ id: `CHAR-UNASSIGNED-${String(index + 2).padStart(2, '0')}`, displayName: `Unassigned Character ${index + 2}`, canonicalIdentityKnown: false })),
]);

export function validateCharacterSlot(slotId) {
  return CHARACTER_SLOTS.some((slot) => slot.id === slotId);
}
