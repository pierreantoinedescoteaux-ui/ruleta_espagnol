// Judged before running the source lookup. These are ordinary objects for
// putting on oneself (including a shoulder bag) or edible produce to buy/eat.
// The topic prior predicts "yes" even for payment cards and shop staff.
export function fits({es,role}) {
  if(role==='produce')return !['el precio','el efectivo','la tarjeta'].includes(es);
  if(role==='wear')return !/^(la tienda( |$)|el (regalo|vendedor|dependiente|probador|estanco|bolsillo|centro comercial)$|la (talla|papelería|marca)$)/.test(es);
  return false;
}
