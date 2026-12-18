/**
 * Lo que hay dentro del baúl, en orden.
 *  kind: 'constellation' → abre esa constelación de memories.js
 *        'birthday'      → sorpresa de cumpleaños (se abre sola en su fecha, ver birthday.js)
 *        'locked'        → bloqueado; muestra "message" al tocarlo
 */
export const baulItems = [
  { kind: 'constellation', id: 'feliz-dia', date: '21 de septiembre', title: 'Flores amarillas', emoji: '🌻' },
  { kind: 'locked', date: '5 de diciembre', emoji: '💞', message: 'Próximamente, mi amor hermosa' },
  { kind: 'birthday', date: '19 de diciembre', title: 'Feliz Cumpleaños', emoji: '🎂' },
  { kind: 'locked', date: '24 de diciembre', emoji: '🎄', message: 'En las fiestas se desbloqueará, mi vida' },
];
